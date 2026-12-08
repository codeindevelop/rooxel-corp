import { Injectable } from '@nestjs/common';
import { UpdateAccountStatusService } from '../update-account-status/update-account-status.service.js';
import { AccountStatus } from '../../dto/account-status.enum.js';
import { SuspendAccountRequest } from '../../requests/suspend-account/suspend-account.request.js';

@Injectable()
export class SuspendAccountService {
  constructor(
    private readonly updateAccountStatusService: UpdateAccountStatusService,
  ) {}

  async execute(id: string, _request: SuspendAccountRequest) {
    // Additional suspension logic can be added here
    // e.g., send notification, revoke sessions, etc.
    return this.updateAccountStatusService.execute(id, AccountStatus.SUSPENDED);
  }
}
