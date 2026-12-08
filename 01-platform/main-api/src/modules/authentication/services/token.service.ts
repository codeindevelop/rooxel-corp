import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { RedisService } from '../../../infrastructure/redis/redis.service.js';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';

export interface TokenPayload {
  accountId: string;
  identityId: string;
  sessionId: string;
  mfaVerified?: boolean;
  type?: 'access' | 'refresh';
}

export interface GeneratedTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface SessionData {
  accountId: string;
  identityId: string;
  clientId?: string;
  deviceId?: string;
  rememberMe?: boolean;
}

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly jwtService: JwtService;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {
    this.jwtService = new JwtService({
      secret: this.configService.get<string>('authentication.jwt.secret'),
      signOptions: {
        issuer:
          this.configService.get<string>('authentication.jwt.issuer') ??
          'rooxel-identity',
        audience:
          this.configService.get<string>('authentication.jwt.audience') ??
          'rooxel-platform',
        // HMAC signing matches the secret-based configuration the application
        // currently ships. Asymmetric signing (RS256) requires an approved key
        // management service; configure one before switching algorithms.
        algorithm: 'HS256',
      },
    });
  }

  async generateTokens(payload: TokenPayload): Promise<GeneratedTokens> {
    const accessTokenTtl = this.parseTtl(
      this.configService.get<string>('authentication.jwt.expiresIn') ?? '15m',
    );
    const refreshTokenTtl = this.parseTtl(
      this.configService.get<string>('authentication.jwt.refreshExpiresIn') ??
        '7d',
    );

    const accessToken = await this.jwtService.signAsync(
      {
        ...payload,
        type: 'access',
      },
      { expiresIn: `${accessTokenTtl}s` },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        ...payload,
        type: 'refresh',
      },
      { expiresIn: `${refreshTokenTtl}s` },
    );

    // Store refresh token hash in Redis
    const refreshTokenHash = await this.hashToken(refreshToken);
    const redisKey = `refresh:${payload.sessionId}`;
    await this.redis.set(redisKey, refreshTokenHash, refreshTokenTtl);

    return {
      accessToken,
      refreshToken,
      expiresIn: accessTokenTtl,
      refreshExpiresIn: refreshTokenTtl,
    };
  }

  async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(token, {
        issuer:
          this.configService.get<string>('authentication.jwt.issuer') ??
          'rooxel-identity',
        audience:
          this.configService.get<string>('authentication.jwt.audience') ??
          'rooxel-platform',
        algorithms: ['HS256'],
      });

      if (payload.type !== 'access') {
        return null;
      }

      return {
        accountId: payload.accountId,
        identityId: payload.identityId,
        sessionId: payload.sessionId,
        mfaVerified: payload.mfaVerified,
      };
    } catch {
      return null;
    }
  }

  async verifyRefreshToken(
    token: string,
    sessionId: string,
  ): Promise<TokenPayload | null> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(token, {
        issuer:
          this.configService.get<string>('authentication.jwt.issuer') ??
          'rooxel-identity',
        audience:
          this.configService.get<string>('authentication.jwt.audience') ??
          'rooxel-platform',
        algorithms: ['HS256'],
      });

      if (payload.type !== 'refresh') {
        return null;
      }

      // Verify against stored hash
      const redisKey = `refresh:${sessionId}`;
      const storedHash = await this.redis.get(redisKey);

      if (!storedHash) {
        return null;
      }

      const isValid = await this.verifyTokenHash(token, storedHash);
      if (!isValid) {
        return null;
      }

      return {
        accountId: payload.accountId,
        identityId: payload.identityId,
        sessionId: payload.sessionId,
        mfaVerified: payload.mfaVerified,
      };
    } catch {
      return null;
    }
  }

  async refresh(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    refreshExpiresIn: number;
  }> {
    // Decode without verification to get session ID
    let payload: TokenPayload;
    try {
      payload = this.jwtService.decode<TokenPayload>(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!payload?.sessionId) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Verify refresh token
    const verified = await this.verifyRefreshToken(
      refreshToken,
      payload.sessionId,
    );
    if (!verified) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Generate new tokens
    const newTokens = await this.generateTokens({
      accountId: verified.accountId,
      identityId: verified.identityId,
      sessionId: verified.sessionId,
      mfaVerified: verified.mfaVerified,
    });

    // Invalidate old refresh token
    await this.revoke(refreshToken);

    return newTokens;
  }

  async revoke(refreshToken: string): Promise<void> {
    let payload: TokenPayload;
    try {
      payload = this.jwtService.decode<TokenPayload>(refreshToken);
    } catch {
      return; // Token is malformed, nothing to do
    }

    if (payload?.sessionId) {
      const redisKey = `refresh:${payload.sessionId}`;
      await this.redis.del(redisKey);
    }
  }

  async revokeAllForAccount(accountId: string): Promise<number> {
    const sessions = await this.prisma.session.findMany({
      where: { accountId },
      select: { id: true },
    });

    // Remove all stored refresh token hashes for these sessions
    for (const session of sessions) {
      await this.redis.del(`refresh:${session.id}`);
    }

    return sessions.length;
  }

  async createSession(data: SessionData): Promise<{ id: string }> {
    const sessionId = randomUUID();

    await this.prisma.session.create({
      data: {
        id: sessionId,
        accountId: data.accountId,
        identityId: data.identityId,
        clientId: data.clientId,
        deviceId: data.deviceId,
        status: 'active',
        expiresAt: new Date(
          Date.now() + (data.rememberMe ? 30 * 86400 * 1000 : 86400 * 1000),
        ), // 30 days or 1 day
      },
    });

    return { id: sessionId };
  }

  private async hashToken(token: string): Promise<string> {
    const saltRounds =
      this.configService.get<number>('security.bcryptRounds') ?? 12;
    return bcrypt.hash(token, saltRounds);
  }

  private async verifyTokenHash(token: string, hash: string): Promise<boolean> {
    return bcrypt.compare(token, hash);
  }

  private parseTtl(ttlString: string): number {
    const match = ttlString.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 900; // Default 15m
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return 900;
    }
  }
}
