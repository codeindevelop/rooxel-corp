import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { PasskeyRegisterDto } from '../dto/passkey-register.dto.js';
import { PasskeyResponseDto } from '../dto/passkey-response.dto.js';
import { PasskeyAuthenticateDto } from '../dto/passkey-authenticate.dto.js';
import { randomBytes } from 'crypto';

@Injectable()
export class PasskeyService {
  private readonly logger = new Logger(PasskeyService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async startRegistration(
    passkeyRegisterDto: PasskeyRegisterDto,
    identityId: string,
  ): Promise<PasskeyResponseDto> {
    const identity = await this.prisma.identity.findUnique({
      where: { id: identityId },
    });

    if (!identity) {
      throw new NotFoundException('Identity not found');
    }

    // Generate challenge
    const challenge = randomBytes(32).toString('base64url');

    // Store challenge temporarily
    await this.prisma.passkeyChallenge.upsert({
      where: { identityId },
      create: {
        identityId,
        challenge,
        type: 'registration',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      },
      update: {
        challenge,
        type: 'registration',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    // Get existing credentials for exclude list
    const existingCredentials = await this.prisma.passkeyCredential.findMany({
      where: { identityId },
      select: { credentialId: true },
    });

    const excludeCredentials = existingCredentials.map((c) => ({
      id: c.credentialId,
      type: 'public-key' as const,
      transports: ['internal', 'hybrid'] as const,
    }));

    const creationOptions = {
      publicKey: {
        rp: {
          name: 'Rooxel',
          id: new URL(
            this.configService.get<string>('authentication.oidc.issuerUrl') ??
              'http://localhost:3000',
          ).hostname,
        },
        user: {
          id: identityId,
          name: identity.email,
          displayName: passkeyRegisterDto.displayName,
        },
        challenge: Buffer.from(challenge, 'base64url'),
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' }, // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment:
            passkeyRegisterDto.authenticatorAttachment ?? 'platform',
          requireResidentKey: passkeyRegisterDto.requireResidentKey ?? true,
          residentKey: 'required' as const,
        },
        timeout: 60000,
        attestation: 'direct',
        excludeCredentials,
      },
    };

    return {
      credentialId: '',
      displayName: passkeyRegisterDto.displayName,
      authenticatorAttachment:
        passkeyRegisterDto.authenticatorAttachment ?? 'platform',
      createdAt: new Date(),
      creationOptions,
      message: 'Passkey registration options generated',
    };
  }

  async finishRegistration(
    credential: unknown,
    identityId: string,
  ): Promise<PasskeyResponseDto> {
    // In a real implementation, this would verify the attestation
    // For now, we'll create a mock credential
    const parsedCredential = credential as {
      id: string;
      rawId: string;
      response: {
        attestationObject: string;
        clientDataJSON: string;
      };
      type: string;
    };

    // Verify challenge
    const storedChallenge = await this.prisma.passkeyChallenge.findUnique({
      where: { identityId },
    });

    if (!storedChallenge || storedChallenge.type !== 'registration') {
      throw new ConflictException('Invalid or expired challenge');
    }

    if (new Date() > storedChallenge.expiresAt) {
      throw new ConflictException('Challenge expired');
    }

    // Store credential
    const passkeyCredential = await this.prisma.passkeyCredential.create({
      data: {
        identityId,
        credentialId: parsedCredential.id,
        publicKey: 'mock-public-key', // In real impl, extract from attestation
        counter: 0,
        deviceType: 'platform',
        transports: ['internal'],
        name: 'Passkey',
      },
    });

    // Clean up challenge
    await this.prisma.passkeyChallenge.delete({
      where: { identityId },
    });

    this.logger.log(`Passkey registered for identity: ${identityId}`);

    return {
      credentialId: passkeyCredential.credentialId,
      displayName: passkeyCredential.name,
      authenticatorAttachment: passkeyCredential.deviceType,
      createdAt: passkeyCredential.createdAt,
      message: 'Passkey registered successfully',
    };
  }

  async startAuthentication(
    passkeyAuthenticateDto: PasskeyAuthenticateDto,
    identityId?: string,
  ): Promise<PasskeyResponseDto> {
    // Generate challenge
    const challenge = randomBytes(32).toString('base64url');

    // Find identity if username hint provided
    let foundIdentityId = identityId;
    if (passkeyAuthenticateDto.username && !identityId) {
      const identity = await this.prisma.identity.findUnique({
        where: { username: passkeyAuthenticateDto.username },
      });
      if (identity) {
        foundIdentityId = identity.id;
      }
    }

    // Get allowed credentials
    let allowCredentials: Array<{
      id: string;
      type: 'public-key';
      transports: string[];
    }> = [];
    if (foundIdentityId) {
      const credentials = await this.prisma.passkeyCredential.findMany({
        where: { identityId: foundIdentityId },
        select: { credentialId: true },
      });
      allowCredentials = credentials.map((c) => ({
        id: c.credentialId,
        type: 'public-key' as const,
        transports: ['internal', 'hybrid'] as const,
      }));
    }

    // Store challenge
    const challengeIdentityId = foundIdentityId ?? 'anonymous';
    await this.prisma.passkeyChallenge.upsert({
      where: { identityId: challengeIdentityId },
      create: {
        identityId: challengeIdentityId,
        challenge,
        type: 'authentication',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
      update: {
        challenge,
        type: 'authentication',
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    const requestOptions = {
      publicKey: {
        challenge: Buffer.from(challenge, 'base64url'),
        allowCredentials,
        timeout: 60000,
        userVerification: 'required' as const,
      },
    };

    return {
      credentialId: '',
      displayName: '',
      authenticatorAttachment: 'platform',
      createdAt: new Date(),
      requestOptions,
      message: 'Passkey authentication options generated',
    };
  }

  async finishAuthentication(
    credential: unknown,
    identityId?: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    refreshExpiresIn: number;
  }> {
    // In a real implementation, this would verify the assertion
    // For now, we'll return mock tokens
    const parsedCredential = credential as {
      id: string;
      rawId: string;
      response: {
        authenticatorData: string;
        clientDataJSON: string;
        signature: string;
        userHandle?: string;
      };
      type: string;
    };

    // Verify challenge
    let storedIdentityId = identityId;
    if (!storedIdentityId && parsedCredential.response.userHandle) {
      storedIdentityId = Buffer.from(
        parsedCredential.response.userHandle,
        'base64url',
      ).toString();
    }

    if (!storedIdentityId) {
      throw new ConflictException('Identity not found');
    }

    const storedChallenge = await this.prisma.passkeyChallenge.findUnique({
      where: { identityId: storedIdentityId },
    });

    if (!storedChallenge || storedChallenge.type !== 'authentication') {
      throw new ConflictException('Invalid or expired challenge');
    }

    if (new Date() > storedChallenge.expiresAt) {
      throw new ConflictException('Challenge expired');
    }

    // Update credential counter
    await this.prisma.passkeyCredential.update({
      where: { credentialId: parsedCredential.id },
      data: {
        counter: { increment: 1 },
        lastUsedAt: new Date(),
      },
    });

    // Clean up challenge
    await this.prisma.passkeyChallenge.delete({
      where: { identityId: storedIdentityId },
    });

    // In a real implementation, generate actual tokens
    // For now, return mock tokens
    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      expiresIn: 900,
      refreshExpiresIn: 604800,
    };
  }

  async list(identityId: string): Promise<PasskeyResponseDto[]> {
    const credentials = await this.prisma.passkeyCredential.findMany({
      where: { identityId },
      orderBy: { createdAt: 'desc' },
    });

    return credentials.map((c) => ({
      credentialId: c.credentialId,
      displayName: c.name,
      authenticatorAttachment: c.deviceType,
      createdAt: c.createdAt,
      lastUsedAt: c.lastUsedAt ?? undefined,
    }));
  }

  async revoke(identityId: string, credentialId: string): Promise<void> {
    await this.prisma.passkeyCredential.delete({
      where: {
        identityId,
        credentialId,
      },
    });

    this.logger.log(
      `Passkey revoked: ${credentialId} for identity: ${identityId}`,
    );
  }
}
