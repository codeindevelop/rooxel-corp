import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { RedisService } from '../../../infrastructure/redis/redis.service.js';
import { TokenService } from './token.service.js';
import { ChangePasswordDto } from '../dto/change-password.dto.js';
import { ResetPasswordDto } from '../dto/reset-password.dto.js';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

@Injectable()
export class CredentialService {
  private readonly logger = new Logger(CredentialService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly tokenService: TokenService,
  ) {}

  async setPassword(identityId: string, password: string): Promise<void> {
    const saltRounds =
      this.configService.get<number>('security.bcryptRounds') ?? 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    await this.prisma.credential.upsert({
      where: { identityId },
      create: {
        identityId,
        passwordHash,
      },
      update: {
        passwordHash,
        updatedAt: new Date(),
      },
    });

    this.logger.log(`Password set for identity: ${identityId}`);
  }

  async verifyPassword(identityId: string, password: string): Promise<boolean> {
    const credential = await this.prisma.credential.findUnique({
      where: { identityId },
    });

    if (!credential || !credential.passwordHash) {
      return false;
    }

    return bcrypt.compare(password, credential.passwordHash);
  }

  async changePassword(_changePasswordDto: ChangePasswordDto): Promise<void> {
    // This would need the identity ID from the authenticated user context
    // For now, we'll need to pass it in or get from a request context
    // This is a placeholder implementation
    throw new Error(
      'changePassword requires identityId from authentication context',
    );
  }

  async changePasswordForIdentity(
    identityId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const isValid = await this.verifyPassword(identityId, currentPassword);
    if (!isValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    await this.setPassword(identityId, newPassword);

    // Revoke all refresh tokens for security
    // This would be handled by the token service
    this.logger.log(`Password changed for identity: ${identityId}`);
  }

  async requestPasswordReset(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<void> {
    const identity = await this.prisma.identity.findUnique({
      where: { email: resetPasswordDto.email },
    });

    if (!identity) {
      // Don't reveal if email exists
      this.logger.log(
        `Password reset requested for non-existent email: ${resetPasswordDto.email}`,
      );
      return;
    }

    // Generate reset token
    const resetToken = randomBytes(32).toString('hex');
    const resetTokenHash = await this.hashToken(resetToken);
    const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour

    await this.prisma.passwordResetToken.create({
      data: {
        identityId: identity.id,
        tokenHash: resetTokenHash,
        expiresAt,
      },
    });

    // In a real implementation, send email with reset link
    // await this.emailService.sendPasswordReset(identity.email, resetToken, resetPasswordDto.redirectUrl);

    this.logger.log(`Password reset requested for identity: ${identity.id}`);
  }

  async confirmPasswordReset(
    token: string,
    newPassword: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    refreshExpiresIn: number;
  }> {
    const tokenHash = await this.hashToken(token);

    const resetToken = await this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { identity: { include: { account: true } } },
    });

    if (!resetToken) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Update password
    await this.setPassword(resetToken.identityId, newPassword);

    // Mark token as used
    await this.prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    });

    // Revoke all sessions for security
    await this.tokenService.revokeAllForAccount(
      resetToken.identity.account!.id,
    );

    // Create new session and tokens
    const session = await this.tokenService.createSession({
      accountId: resetToken.identity.account!.id,
      identityId: resetToken.identityId,
    });

    const tokens = await this.tokenService.generateTokens({
      accountId: resetToken.identity.account!.id,
      identityId: resetToken.identityId,
      sessionId: session.id,
    });

    this.logger.log(
      `Password reset confirmed for identity: ${resetToken.identityId}`,
    );

    return tokens;
  }

  private async hashToken(token: string): Promise<string> {
    const saltRounds =
      this.configService.get<number>('security.bcryptRounds') ?? 12;
    return bcrypt.hash(token, saltRounds);
  }
}
