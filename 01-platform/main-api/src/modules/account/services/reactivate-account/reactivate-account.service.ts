import { Injectable } from '@nestjs/common';
import { UpdateAccountStatusService } from '../update-account-status/update-account-status.service.js';
import { AccountStatus } from '../../dto/account-status.enum.js';
import { ReactivateAccountRequest } from '../../requests/reactivate-account/reactivate-account.request.js';

@Injectable()
export class ReactivateAccountService {
  constructor(
    private readonly updateAccountStatusService: UpdateAccountStatusService,
  ) {}

  async execute(id: string, _request: ReactivateAccountRequest) {
    // Additional reactivation logic can be added here
    return this.updateAccountStatusService.execute(id, AccountStatus.ACTIVE);
  }
}
