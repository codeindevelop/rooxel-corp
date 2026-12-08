import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { FastifyRequest } from 'fastify';
import { AuthenticationService } from './authentication.service.js';
import { TokenService } from './services/token.service.js';
import { CredentialService } from './services/credential.service.js';
import { MfaService } from './services/mfa.service.js';
import { PasskeyService } from './services/passkey.service.js';
import { SignInDto } from './dto/sign-in.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { MfaEnrollDto } from './dto/mfa-enroll.dto.js';
import { MfaVerifyDto } from './dto/mfa-verify.dto.js';
import { PasskeyRegisterDto } from './dto/passkey-register.dto.js';
import { PasskeyAuthenticateDto } from './dto/passkey-authenticate.dto.js';
import { TokenResponseDto } from './dto/token-response.dto.js';
import { MfaResponseDto } from './dto/mfa-response.dto.js';
import { PasskeyResponseDto } from './dto/passkey-response.dto.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthenticationController {
  constructor(
    private readonly authService: AuthenticationService,
    private readonly tokenService: TokenService,
    private readonly credentialService: CredentialService,
    private readonly mfaService: MfaService,
    private readonly passkeyService: PasskeyService,
  ) {}

  private async getIdentityIdFromRequest(
    request: FastifyRequest,
  ): Promise<string> {
    const authorization = request.headers.authorization ?? '';
    if (!authorization.startsWith('Bearer ')) {
      return '';
    }

    const payload = await this.tokenService.verifyAccessToken(
      authorization.slice(7),
    );
    return payload?.identityId ?? '';
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with credentials' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sign in successful',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid credentials',
  })
  async signIn(@Body() signInDto: SignInDto): Promise<TokenResponseDto> {
    return this.authService.signIn(signInDto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Token refreshed',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid refresh token',
  })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<TokenResponseDto> {
    const result = await this.tokenService.refresh(
      refreshTokenDto.refreshToken,
    );
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      refreshExpiresIn: result.refreshExpiresIn,
      tokenType: 'Bearer',
    };
  }

  @Post('signout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign out (revoke refresh token)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Signed out successfully',
  })
  async signOut(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<{ success: boolean }> {
    await this.tokenService.revoke(refreshTokenDto.refreshToken);
    return { success: true };
  }

  @Post('password/change')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change password' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Password changed' })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Current password incorrect',
  })
  @ApiBearerAuth()
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<{ success: boolean }> {
    await this.credentialService.changePassword(changePasswordDto);
    return { success: true };
  }

  @Post('password/reset/request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reset email sent if account exists',
  })
  async requestPasswordReset(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<{ success: boolean }> {
    await this.credentialService.requestPasswordReset(resetPasswordDto);
    return { success: true };
  }

  @Post('password/reset/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm password reset' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Password reset successful',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid or expired reset token',
  })
  async confirmPasswordReset(
    @Body() body: { token: string; password: string },
  ): Promise<TokenResponseDto> {
    const tokens = await this.credentialService.confirmPasswordReset(
      body.token,
      body.password,
    );
    return {
      ...tokens,
      tokenType: 'Bearer',
    };
  }

  @Post('mfa/enroll')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enroll MFA (TOTP)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'MFA enrollment initiated',
    type: MfaResponseDto,
  })
  @ApiBearerAuth()
  async enrollMfa(
    @Body() mfaEnrollDto: MfaEnrollDto,
    @Req() request: FastifyRequest,
  ): Promise<MfaResponseDto> {
    const identityId = await this.getIdentityIdFromRequest(request);
    return this.mfaService.enroll(mfaEnrollDto, identityId);
  }

  @Post('mfa/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify MFA code' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'MFA verified',
    type: MfaResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid MFA code',
  })
  @ApiBearerAuth()
  async verifyMfa(
    @Body() mfaVerifyDto: MfaVerifyDto,
    @Req() request: FastifyRequest,
  ): Promise<MfaResponseDto> {
    const identityId = await this.getIdentityIdFromRequest(request);
    return this.mfaService.verify(mfaVerifyDto, identityId);
  }

  @Post('mfa/disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disable MFA' })
  @ApiResponse({ status: HttpStatus.OK, description: 'MFA disabled' })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid credentials',
  })
  @ApiBearerAuth()
  async disableMfa(
    @Body() mfaVerifyDto: MfaVerifyDto,
    @Req() request: FastifyRequest,
  ): Promise<{ success: boolean }> {
    const identityId = await this.getIdentityIdFromRequest(request);
    await this.mfaService.disable(mfaVerifyDto, identityId);
    return { success: true };
  }

  @Post('passkeys/register/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start passkey registration' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Passkey registration options',
    type: PasskeyResponseDto,
  })
  @ApiBearerAuth()
  async startPasskeyRegistration(
    @Body() passkeyRegisterDto: PasskeyRegisterDto,
    @Req() request: FastifyRequest,
  ): Promise<PasskeyResponseDto> {
    const identityId = await this.getIdentityIdFromRequest(request);
    return this.passkeyService.startRegistration(
      passkeyRegisterDto,
      identityId,
    );
  }

  @Post('passkeys/register/finish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Finish passkey registration' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Passkey registered',
    type: PasskeyResponseDto,
  })
  @ApiBearerAuth()
  async finishPasskeyRegistration(
    @Body() body: { credential: unknown },
    @Req() request: FastifyRequest,
  ): Promise<PasskeyResponseDto> {
    const identityId = await this.getIdentityIdFromRequest(request);
    return this.passkeyService.finishRegistration(body.credential, identityId);
  }

  @Post('passkeys/authenticate/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start passkey authentication' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Passkey authentication options',
    type: PasskeyResponseDto,
  })
  async startPasskeyAuthentication(
    @Body() passkeyAuthenticateDto: PasskeyAuthenticateDto,
    @Req() request: FastifyRequest,
  ): Promise<PasskeyResponseDto> {
    const identityId = await this.getIdentityIdFromRequest(request);
    return this.passkeyService.startAuthentication(
      passkeyAuthenticateDto,
      identityId || undefined,
    );
  }

  @Post('passkeys/authenticate/finish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Finish passkey authentication' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Passkey authenticated',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Passkey authentication failed',
  })
  async finishPasskeyAuthentication(
    @Body() body: { credential: unknown },
    @Req() request: FastifyRequest,
  ): Promise<TokenResponseDto> {
    const identityId = await this.getIdentityIdFromRequest(request);
    const tokens = await this.passkeyService.finishAuthentication(
      body.credential,
      identityId || undefined,
    );
    return {
      ...tokens,
      tokenType: 'Bearer',
    };
  }

  @Get('passkeys')
  @ApiOperation({ summary: 'List registered passkeys' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of passkeys',
    type: [PasskeyResponseDto],
  })
  @ApiBearerAuth()
  async listPasskeys(
    @Req() request: FastifyRequest,
  ): Promise<PasskeyResponseDto[]> {
    const identityId = await this.getIdentityIdFromRequest(request);
    return this.passkeyService.list(identityId);
  }

  @Delete('passkeys/:credentialId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke passkey' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Passkey revoked' })
  @ApiBearerAuth()
  async revokePasskey(
    @Param('credentialId') credentialId: string,
    @Req() request: FastifyRequest,
  ): Promise<{ success: boolean }> {
    const identityId = await this.getIdentityIdFromRequest(request);
    await this.passkeyService.revoke(identityId, credentialId);
    return { success: true };
  }

  @Get('.well-known/openid-configuration')
  @ApiOperation({ summary: 'OIDC Discovery endpoint' })
  @ApiResponse({ status: HttpStatus.OK, description: 'OIDC configuration' })
  async getOidcConfiguration(): Promise<Record<string, unknown>> {
    return this.authService.getOidcConfiguration();
  }

  @Get('jwks')
  @ApiOperation({ summary: 'JWKS endpoint' })
  @ApiResponse({ status: HttpStatus.OK, description: 'JSON Web Key Set' })
  async getJwks(): Promise<{ keys: unknown[] }> {
    return this.authService.getJwks();
  }
}
