import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { SessionService } from '../../session/session.service.js';
import { SessionLifecycleService } from '../../session/services/session-lifecycle.service.js';
import { AdminRevokeSessionDto } from '../dto/admin-revoke-session.dto.js';
import { SessionResponseDto } from '../../session/dto/session-response.dto.js';

@Injectable()
export class AdminSessionService {
  private readonly logger = new Logger(AdminSessionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionService: SessionService,
    private readonly sessionLifecycleService: SessionLifecycleService,
  ) {}

  async listAccountSessions(accountId: string): Promise<SessionResponseDto[]> {
    return this.sessionService.findByAccount(accountId);
  }

  async revokeSession(
    id: string,
    revokeSessionDto: AdminRevokeSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionLifecycleService.revoke(id, revokeSessionDto);
  }

  async revokeAllAccountSessions(
    accountId: string,
  ): Promise<{ revokedCount: number }> {
    return this.sessionLifecycleService.revokeAllForAccount(accountId);
  }
}
