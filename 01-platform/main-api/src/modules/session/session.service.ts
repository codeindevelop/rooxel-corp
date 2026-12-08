import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { RedisService } from '../../infrastructure/redis/redis.service.js';
import { ConfigService } from '@nestjs/config';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';
import { SessionStatus } from './dto/session-status.enum.js';
import { RevokeReason } from './dto/revoke-reason.enum.js';
import { randomUUID } from 'crypto';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly sessionPrefix = 'session:';
  private readonly defaultTtl: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly configService: ConfigService,
  ) {
    this.defaultTtl = this.parseTtl(
      this.configService.get<string>('session.expiresIn') ?? '24h',
    );
  }

  async create(
    createSessionDto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    const sessionId = this.generateSessionId();
    const now = new Date();
    const ttl = createSessionDto.ttl ?? this.defaultTtl;
    const expiresAt = new Date(now.getTime() + ttl * 1000);

    const session = await this.prisma.session.create({
      data: {
        id: sessionId,
        accountId: createSessionDto.accountId,
        identityId: createSessionDto.identityId,
        clientId: createSessionDto.clientId,
        deviceId: createSessionDto.deviceId,
        deviceName: createSessionDto.deviceName,
        deviceType: createSessionDto.deviceType,
        userAgent: createSessionDto.userAgent,
        ipAddress: createSessionDto.ipAddress,
        country: createSessionDto.country,
        city: createSessionDto.city,
        mfaVerified: createSessionDto.mfaVerified ?? false,
        passkeyUsed: createSessionDto.passkeyUsed ?? false,
        riskScore: createSessionDto.riskScore ?? 0,
        status: SessionStatus.ACTIVE,
        expiresAt,
      },
    });

    // Cache in Redis for fast lookups
    await this.cacheSession(session);

    this.logger.log(
      `Session created: ${sessionId} for account: ${createSessionDto.accountId}`,
    );

    return this.toResponseDto(session);
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    accountId?: string,
    status?: string,
  ): Promise<{
    data: SessionResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100);

    const where: Record<string, unknown> = {};

    if (accountId) {
      where.accountId = accountId;
    }

    if (status) {
      where.status = status;
    }

    const [sessions, total] = await Promise.all([
      this.prisma.session.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.session.count({ where }),
    ]);

    return {
      data: sessions.map((session) => this.toResponseDto(session)),
      total,
      page,
      limit: take,
    };
  }

  async findOne(id: string): Promise<SessionResponseDto> {
    // Try Redis first
    const cached = await this.getCachedSession(id);
    if (cached) {
      return cached;
    }

    const session = await this.prisma.session.findUnique({
      where: { id },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // Cache for next time
    await this.cacheSession(session);

    return this.toResponseDto(session);
  }

  async findByAccount(accountId: string): Promise<SessionResponseDto[]> {
    const sessions = await this.prisma.session.findMany({
      where: { accountId },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map((session) => this.toResponseDto(session));
  }

  async findActiveByAccount(accountId: string): Promise<SessionResponseDto[]> {
    const sessions = await this.prisma.session.findMany({
      where: {
        accountId,
        status: SessionStatus.ACTIVE,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map((session) => this.toResponseDto(session));
  }

  async validate(id: string): Promise<SessionResponseDto | null> {
    const session = await this.findOne(id);

    if (session.status !== SessionStatus.ACTIVE) {
      return null;
    }

    if (new Date(session.expiresAt) < new Date()) {
      await this.expireSession(id);
      return null;
    }

    // Update last activity
    await this.updateLastActivity(id);

    return session;
  }

  async updateStatus(
    id: string,
    status: SessionStatus,
  ): Promise<SessionResponseDto> {
    await this.findOne(id);

    const updatedSession = await this.prisma.session.update({
      where: { id },
      data: { status },
    });

    // Invalidate cache
    await this.invalidateCache(id);

    // Cache new status
    await this.cacheSession(updatedSession);

    return this.toResponseDto(updatedSession);
  }

  async revoke(
    id: string,
    reason: string,
    details?: string,
    revokedByAdmin: boolean = false,
  ): Promise<SessionResponseDto> {
    const session = await this.findOne(id);

    if (session.status === SessionStatus.REVOKED) {
      throw new ConflictException('Session is already revoked');
    }

    const updatedSession = await this.prisma.session.update({
      where: { id },
      data: {
        status: SessionStatus.REVOKED,
        revocationReason: reason,
        revocationDetails: details,
        revokedByAdmin,
        revokedAt: new Date(),
      },
    });

    // Invalidate cache
    await this.invalidateCache(id);

    this.logger.log(`Session revoked: ${id}, reason: ${reason}`);

    return this.toResponseDto(updatedSession);
  }

  async revokeAllForAccount(
    accountId: string,
  ): Promise<{ revokedCount: number }> {
    const sessions = await this.prisma.session.findMany({
      where: {
        accountId,
        status: SessionStatus.ACTIVE,
      },
      select: { id: true },
    });

    if (sessions.length === 0) {
      return { revokedCount: 0 };
    }

    await this.prisma.session.updateMany({
      where: {
        id: { in: sessions.map((s) => s.id) },
      },
      data: {
        status: SessionStatus.REVOKED,
        revocationReason: 'revoke_all',
        revokedAt: new Date(),
      },
    });

    // Invalidate all caches
    for (const session of sessions) {
      await this.invalidateCache(session.id);
    }

    this.logger.log(
      `Revoked ${sessions.length} sessions for account: ${accountId}`,
    );

    return { revokedCount: sessions.length };
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.session.delete({ where: { id } });
    await this.invalidateCache(id);
    this.logger.log(`Session deleted: ${id}`);
  }

  async cleanupExpired(): Promise<number> {
    const result = await this.prisma.session.updateMany({
      where: {
        status: SessionStatus.ACTIVE,
        expiresAt: { lt: new Date() },
      },
      data: {
        status: SessionStatus.EXPIRED,
      },
    });

    if (result.count > 0) {
      this.logger.log(`Expired ${result.count} sessions`);
    }

    return result.count;
  }

  private async cacheSession(session: {
    id: string;
    [key: string]: unknown;
  }): Promise<void> {
    const key = `${this.sessionPrefix}${session.id}`;
    const ttl = Math.ceil(
      (new Date(session.expiresAt as Date).getTime() - Date.now()) / 1000,
    );
    if (ttl > 0) {
      await this.redis.set(key, JSON.stringify(session), ttl);
    }
  }

  private async getCachedSession(
    id: string,
  ): Promise<SessionResponseDto | null> {
    const key = `${this.sessionPrefix}${id}`;
    const cached = await this.redis.get(key);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Ignore parse errors
      }
    }
    return null;
  }

  private async invalidateCache(id: string): Promise<void> {
    const key = `${this.sessionPrefix}${id}`;
    await this.redis.del(key);
  }

  private async updateLastActivity(id: string): Promise<void> {
    const session = await this.prisma.session.update({
      where: { id },
      data: { lastActivityAt: new Date() },
    });
    await this.cacheSession(session);
  }

  private async expireSession(id: string): Promise<void> {
    await this.prisma.session.update({
      where: { id },
      data: { status: SessionStatus.EXPIRED },
    });
    await this.invalidateCache(id);
  }

  private generateSessionId(): string {
    // The session table primary key is a UUID column, so session identifiers
    // must be valid UUIDs (a prefixed opaque string would fail the insert).
    return randomUUID();
  }

  private parseTtl(ttlString: string): number {
    const match = ttlString.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 86400; // Default 24h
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
        return 86400;
    }
  }

  private toResponseDto(session: {
    id: string;
    accountId: string;
    identityId: string;
    clientId?: string | null;
    deviceId?: string | null;
    deviceName?: string | null;
    deviceType?: string | null;
    userAgent?: string | null;
    ipAddress?: string | null;
    country?: string | null;
    city?: string | null;
    mfaVerified: boolean;
    passkeyUsed: boolean;
    riskScore: number;
    status: string;
    revocationReason?: string | null;
    revocationDetails?: string | null;
    revokedByAdmin?: boolean | null;
    createdAt: Date;
    lastActivityAt: Date;
    expiresAt: Date;
    revokedAt?: Date | null;
  }): SessionResponseDto {
    const statusEnum =
      SessionStatus[session.status as keyof SessionStatus] ||
      SessionStatus.ACTIVE;
    return {
      id: session.id,
      accountId: session.accountId,
      identityId: session.identityId,
      clientId: session.clientId ?? undefined,
      deviceId: session.deviceId ?? undefined,
      deviceName: session.deviceName ?? undefined,
      deviceType: session.deviceType ?? undefined,
      userAgent: session.userAgent ?? undefined,
      ipAddress: session.ipAddress ?? undefined,
      country: session.country ?? undefined,
      city: session.city ?? undefined,
      mfaVerified: session.mfaVerified,
      passkeyUsed: session.passkeyUsed,
      riskScore: session.riskScore,
      status: statusEnum,
      revocationReason: session.revocationReason as RevokeReason | undefined,
      revocationDetails: session.revocationDetails ?? undefined,
      revokedByAdmin: session.revokedByAdmin ?? undefined,
      createdAt: session.createdAt,
      lastActivityAt: session.lastActivityAt,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt ?? undefined,
    };
  }
}
