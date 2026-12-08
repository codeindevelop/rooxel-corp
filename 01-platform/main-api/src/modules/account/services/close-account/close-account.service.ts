import { Injectable } from '@nestjs/common';
import { UpdateAccountStatusService } from '../update-account-status/update-account-status.service.js';
import { AccountStatus } from '../../dto/account-status.enum.js';
import { CloseAccountRequest } from '../../requests/close-account/close-account.request.js';

@Injectable()
export class CloseAccountService {
  constructor(
    private readonly updateAccountStatusService: UpdateAccountStatusService,
  ) {}

  async execute(id: string, _request: CloseAccountRequest) {
    // Additional closure logic can be added here
    // e.g., send notification, revoke all sessions, anonymize data, etc.
    return this.updateAccountStatusService.execute(id, AccountStatus.CLOSED);
  }
}
