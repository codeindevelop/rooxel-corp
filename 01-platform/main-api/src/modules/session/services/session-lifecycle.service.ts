import { Injectable, Logger } from '@nestjs/common';
import { SessionService } from '../session.service.js';
import { RevokeSessionDto } from '../dto/revoke-session.dto.js';
import { SessionResponseDto } from '../dto/session-response.dto.js';
import { RevokeReason } from '../dto/revoke-reason.enum.js';

@Injectable()
export class SessionLifecycleService {
  private readonly logger = new Logger(SessionLifecycleService.name);

  constructor(private readonly sessionService: SessionService) {}

  async revoke(
    id: string,
    revokeSessionDto: RevokeSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionService.revoke(
      id,
      revokeSessionDto.reason,
      revokeSessionDto.details,
      revokeSessionDto.revokedByAdmin ?? false,
    );
  }

  async revokeAllForAccount(
    accountId: string,
  ): Promise<{ revokedCount: number }> {
    return this.sessionService.revokeAllForAccount(accountId);
  }

  async revokeByDevice(
    accountId: string,
    deviceId: string,
  ): Promise<{ revokedCount: number }> {
    const sessions = await this.sessionService.findByAccount(accountId);
    const deviceSessions = sessions.filter(
      (s) => s.deviceId === deviceId && s.status === 'active',
    );

    if (deviceSessions.length === 0) {
      return { revokedCount: 0 };
    }

    let revokedCount = 0;
    for (const session of deviceSessions) {
      await this.sessionService.revoke(
        session.id,
        RevokeReason.DEVICE_REMOVED,
        `Device ${deviceId} removed`,
        false,
      );
      revokedCount++;
    }

    this.logger.log(
      `Revoked ${revokedCount} sessions for account ${accountId} on device ${deviceId}`,
    );

    return { revokedCount };
  }

  async validateSession(id: string): Promise<SessionResponseDto | null> {
    return this.sessionService.validate(id);
  }
}
