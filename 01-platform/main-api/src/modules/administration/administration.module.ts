import { Module } from '@nestjs/common';
import { AccountModule } from '../account/account.module.js';
import { SessionModule } from '../session/session.module.js';
import { AdministrationController } from './administration.controller.js';
import { AdministrationService } from './administration.service.js';
import { AdminAccountService } from './services/admin-account.service.js';
import { AdminSessionService } from './services/admin-session.service.js';
import { AdminAuditService } from './services/admin-audit.service.js';
import { AdminOAuthClientService } from './services/admin-oauth-client.service.js';

@Module({
  imports: [AccountModule, SessionModule],
  controllers: [AdministrationController],
  providers: [
    AdministrationService,
    AdminAccountService,
    AdminSessionService,
    AdminAuditService,
    AdminOAuthClientService,
  ],
  exports: [
    AdministrationService,
    AdminAccountService,
    AdminSessionService,
    AdminAuditService,
    AdminOAuthClientService,
  ],
})
export class AdministrationModule {}
