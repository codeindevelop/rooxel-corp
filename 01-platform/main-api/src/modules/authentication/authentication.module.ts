import { Module } from '@nestjs/common';
import { AuthenticationController } from './authentication.controller.js';
import { AuthenticationService } from './authentication.service.js';
import { TokenService } from './services/token.service.js';
import { CredentialService } from './services/credential.service.js';
import { MfaService } from './services/mfa.service.js';
import { PasskeyService } from './services/passkey.service.js';

@Module({
  controllers: [AuthenticationController],
  providers: [
    AuthenticationService,
    TokenService,
    CredentialService,
    MfaService,
    PasskeyService,
  ],
  exports: [
    AuthenticationService,
    TokenService,
    CredentialService,
    MfaService,
    PasskeyService,
  ],
})
export class AuthenticationModule {}
