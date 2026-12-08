import { Injectable } from '@nestjs/common';
import { AdminAccountService } from './services/admin-account.service.js';
import { AdminSessionService } from './services/admin-session.service.js';
import { AdminAuditService } from './services/admin-audit.service.js';
import { AdminOAuthClientService } from './services/admin-oauth-client.service.js';

@Injectable()
export class AdministrationService {
  constructor(
    private readonly adminAccountService: AdminAccountService,
    private readonly adminSessionService: AdminSessionService,
    private readonly adminAuditService: AdminAuditService,
    private readonly adminOAuthClientService: AdminOAuthClientService,
  ) {}

  // Delegate to specific services
  getAccountService(): AdminAccountService {
    return this.adminAccountService;
  }

  getSessionService(): AdminSessionService {
    return this.adminSessionService;
  }

  getAuditService(): AdminAuditService {
    return this.adminAuditService;
  }

  getOAuthClientService(): AdminOAuthClientService {
    return this.adminOAuthClientService;
  }
}
