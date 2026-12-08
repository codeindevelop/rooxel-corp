import { Injectable, Logger } from '@nestjs/common';
import {
  AccountRepository,
  UpdateAccountData,
} from '../../repositories/contracts/account.repository.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';

@Injectable()
export class UpdateAccountService {
  private readonly logger = new Logger(UpdateAccountService.name);

  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(id: string, data: UpdateAccountData) {
    const account = await this.accountRepository.findById(id);

    if (!account) {
      throw new AccountNotFoundException(id);
    }

    const updatedAccount = await this.accountRepository.update(id, data);

    this.logger.log(`Account updated: ${updatedAccount.id}`);

    return updatedAccount;
  }
}
