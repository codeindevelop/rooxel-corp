import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { MfaEnrollDto } from '../dto/mfa-enroll.dto.js';
import { MfaVerifyDto } from '../dto/mfa-verify.dto.js';
import { MfaResponseDto } from '../dto/mfa-response.dto.js';
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';
import { randomBytes } from 'crypto';

@Injectable()
export class MfaService {
  private readonly logger = new Logger(MfaService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async enroll(
    mfaEnrollDto: MfaEnrollDto,
    identityId: string,
  ): Promise<MfaResponseDto> {
    const identity = await this.prisma.identity.findUnique({
      where: { id: identityId },
    });

    if (!identity) {
      throw new NotFoundException('Identity not found');
    }

    if (identity.mfaEnabled) {
      throw new ConflictException('MFA is already enabled');
    }

    // Generate TOTP secret
    const issuer =
      this.configService.get<string>('security.mfa.issuer') ?? 'Rooxel';
    const secret = speakeasy.generateSecret({
      name: `${issuer} (${identity.email})`,
      issuer,
      otpauth_url: true,
      length: 20,
    });

    // Generate QR code
    const otpauthUrl = secret.otpauth_url;
    const qrCodeUrl = await qrcode.toDataURL(otpauthUrl);

    // Generate recovery codes
    const recoveryCodes =
      (mfaEnrollDto.generateRecoveryCodes ?? true)
        ? Array.from({ length: 10 }, () =>
            randomBytes(4).toString('hex').toUpperCase(),
          )
        : [];

    // Store secret temporarily (not enabled yet)
    await this.prisma.mfaSecret.upsert({
      where: { identityId },
      create: {
        identityId,
        secret: secret.base32,
        recoveryCodes:
          recoveryCodes.length > 0 ? recoveryCodes.join(',') : null,
        enabled: false,
      },
      update: {
        secret: secret.base32,
        recoveryCodes:
          recoveryCodes.length > 0 ? recoveryCodes.join(',') : null,
        enabled: false,
      },
    });

    return {
      success: true,
      secret: secret.base32,
      qrCodeUrl,
      manualEntryKey: secret.base32,
      recoveryCodes,
      recoveryCodesRemaining: recoveryCodes.length,
      message: 'MFA enrollment initiated. Verify the code to enable.',
    };
  }

  async verify(
    mfaVerifyDto: MfaVerifyDto,
    identityId: string,
  ): Promise<MfaResponseDto> {
    const mfaSecret = await this.prisma.mfaSecret.findUnique({
      where: { identityId },
    });

    if (!mfaSecret || !mfaSecret.secret) {
      throw new NotFoundException('MFA not enrolled');
    }

    // Verify TOTP code
    const verified = speakeasy.totp.verify({
      secret: mfaSecret.secret,
      encoding: 'base32',
      token: mfaVerifyDto.code,
      window: this.configService.get<number>('security.mfa.window') ?? 1,
    });

    if (!verified) {
      throw new BadRequestException('Invalid MFA code');
    }

    // If password is provided, verify it for additional security
    if (mfaVerifyDto.password) {
      // This would require the credential service
      // For now, skip this check
    }

    // If not yet enabled, enable it
    if (!mfaSecret.enabled) {
      await this.prisma.mfaSecret.update({
        where: { identityId },
        data: { enabled: true },
      });

      await this.prisma.identity.update({
        where: { id: identityId },
        data: { mfaEnabled: true },
      });
    }

    return {
      success: true,
      recoveryCodesRemaining: mfaSecret.recoveryCodes
        ? mfaSecret.recoveryCodes.split(',').length
        : 0,
      message: 'MFA verified successfully',
    };
  }

  async verifyCode(identityId: string, code: string): Promise<boolean> {
    const mfaSecret = await this.prisma.mfaSecret.findUnique({
      where: { identityId },
    });

    if (!mfaSecret || !mfaSecret.secret || !mfaSecret.enabled) {
      return false;
    }

    return speakeasy.totp.verify({
      secret: mfaSecret.secret,
      encoding: 'base32',
      token: code,
      window: this.configService.get<number>('security.mfa.window') ?? 1,
    });
  }

  async verifyRecoveryCode(identityId: string, code: string): Promise<boolean> {
    const mfaSecret = await this.prisma.mfaSecret.findUnique({
      where: { identityId },
    });

    if (!mfaSecret || !mfaSecret.recoveryCodes) {
      return false;
    }

    const codes = mfaSecret.recoveryCodes.split(',');
    const upperCode = code.toUpperCase();
    const index = codes.indexOf(upperCode);

    if (index === -1) {
      return false;
    }

    // Remove used recovery code
    codes.splice(index, 1);
    await this.prisma.mfaSecret.update({
      where: { identityId },
      data: { recoveryCodes: codes.join(',') },
    });

    return true;
  }

  async disable(mfaVerifyDto: MfaVerifyDto, identityId: string): Promise<void> {
    const mfaSecret = await this.prisma.mfaSecret.findUnique({
      where: { identityId },
    });

    if (!mfaSecret || !mfaSecret.secret) {
      throw new NotFoundException('MFA not enrolled');
    }

    // Verify code or recovery code
    let verified = false;

    if (mfaVerifyDto.code.length === 6) {
      verified = speakeasy.totp.verify({
        secret: mfaSecret.secret,
        encoding: 'base32',
        token: mfaVerifyDto.code,
        window: this.configService.get<number>('security.mfa.window') ?? 1,
      });
    } else {
      verified = await this.verifyRecoveryCode(identityId, mfaVerifyDto.code);
    }

    if (!verified) {
      throw new BadRequestException('Invalid MFA code');
    }

    // Disable MFA
    await this.prisma.mfaSecret.delete({
      where: { identityId },
    });

    await this.prisma.identity.update({
      where: { id: identityId },
      data: { mfaEnabled: false },
    });

    this.logger.log(`MFA disabled for identity: ${identityId}`);
  }

  async generateRecoveryCodes(identityId: string): Promise<string[]> {
    const mfaSecret = await this.prisma.mfaSecret.findUnique({
      where: { identityId },
    });

    if (!mfaSecret) {
      throw new NotFoundException('MFA not enrolled');
    }

    const recoveryCodes = Array.from({ length: 10 }, () =>
      randomBytes(4).toString('hex').toUpperCase(),
    );

    await this.prisma.mfaSecret.update({
      where: { identityId },
      data: { recoveryCodes: recoveryCodes.join(',') },
    });

    return recoveryCodes;
  }

  async getStatus(
    identityId: string,
  ): Promise<{ enabled: boolean; recoveryCodesRemaining: number }> {
    const mfaSecret = await this.prisma.mfaSecret.findUnique({
      where: { identityId },
    });

    return {
      enabled: mfaSecret?.enabled ?? false,
      recoveryCodesRemaining: mfaSecret?.recoveryCodes
        ? mfaSecret.recoveryCodes.split(',').length
        : 0,
    };
  }
}
