import { Injectable, Logger } from '@nestjs/common';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';
import { AccountStatus } from '../../dto/account-status.enum.js';

@Injectable()
export class UpdateAccountStatusService {
  private readonly logger = new Logger(UpdateAccountStatusService.name);

  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(id: string, status: AccountStatus) {
    const account = await this.accountRepository.findById(id);

    if (!account) {
      throw new AccountNotFoundException(id);
    }

    const updatedAccount = await this.accountRepository.updateStatus(
      id,
      status,
    );

    this.logger.log(
      `Account status updated: ${updatedAccount.id} -> ${status}`,
    );

    return updatedAccount;
  }
}
