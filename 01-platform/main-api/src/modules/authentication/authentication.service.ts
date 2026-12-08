import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { RedisService } from '../../infrastructure/redis/redis.service.js';
import { TokenService } from './services/token.service.js';
import { CredentialService } from './services/credential.service.js';
import { MfaService } from './services/mfa.service.js';
import { SignInDto } from './dto/sign-in.dto.js';
import { TokenResponseDto } from './dto/token-response.dto.js';

@Injectable()
export class AuthenticationService {
  private readonly logger = new Logger(AuthenticationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly tokenService: TokenService,
    private readonly credentialService: CredentialService,
    private readonly mfaService: MfaService,
  ) {}

  async signIn(signInDto: SignInDto): Promise<TokenResponseDto> {
    // Find identity by email or username
    const identity = await this.prisma.identity.findFirst({
      where: {
        OR: [
          { email: signInDto.identifier },
          { username: signInDto.identifier },
        ],
      },
      include: {
        account: true,
        credentials: true,
      },
    });

    if (!identity) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (identity.status !== 'active') {
      throw new UnauthorizedException('Account is not active');
    }

    // Verify password
    const isValid = await this.credentialService.verifyPassword(
      identity.id,
      signInDto.password,
    );
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check MFA if enabled
    if (identity.mfaEnabled && !signInDto.mfaCode) {
      throw new UnauthorizedException('MFA code required');
    }

    if (identity.mfaEnabled && signInDto.mfaCode) {
      const mfaValid = await this.mfaService.verifyCode(
        identity.id,
        signInDto.mfaCode,
      );
      if (!mfaValid) {
        throw new UnauthorizedException('Invalid MFA code');
      }
    }

    // Get or create account
    const account = identity.account;
    if (!account) {
      throw new UnauthorizedException('Account not found');
    }

    // Create session
    const session = await this.tokenService.createSession({
      accountId: account.id,
      identityId: identity.id,
      clientId: signInDto.clientId,
      deviceId: signInDto.deviceId,
      rememberMe: signInDto.rememberMe,
    });

    // Generate tokens
    const tokens = await this.tokenService.generateTokens({
      accountId: account.id,
      identityId: identity.id,
      sessionId: session.id,
      mfaVerified: identity.mfaEnabled && !!signInDto.mfaCode,
    });

    this.logger.log(`User signed in: ${identity.id}`);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenType: 'Bearer',
      expiresIn: tokens.expiresIn,
      refreshExpiresIn: tokens.refreshExpiresIn,
      sessionId: session.id,
    };
  }

  async getOidcConfiguration(): Promise<Record<string, unknown>> {
    const issuer =
      this.configService.get<string>('authentication.oidc.issuerUrl') ??
      'http://localhost:3000';

    return {
      issuer,
      authorization_endpoint: `${issuer}/api/v1/auth/authorize`,
      token_endpoint: `${issuer}/api/v1/auth/token`,
      jwks_uri: `${issuer}/api/v1/auth/jwks`,
      userinfo_endpoint: `${issuer}/api/v1/auth/userinfo`,
      end_session_endpoint: `${issuer}/api/v1/auth/logout`,
      scopes_supported: [
        'openid',
        'profile',
        'email',
        'phone',
        'offline_access',
      ],
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      subject_types_supported: ['public'],
      id_token_signing_alg_values_supported: ['HS256'],
      token_endpoint_auth_methods_supported: [
        'client_secret_basic',
        'client_secret_post',
        'none',
      ],
      claims_supported: [
        'sub',
        'name',
        'email',
        'email_verified',
        'phone_number',
        'phone_number_verified',
        'preferred_username',
        'locale',
        'zoneinfo',
      ],
      code_challenge_methods_supported: ['S256'],
    };
  }

  async getJwks(): Promise<{ keys: unknown[] }> {
    // In a real implementation, this would return the actual JWKS
    // For now, return empty keys - would be populated from key management service
    return { keys: [] };
  }
}
