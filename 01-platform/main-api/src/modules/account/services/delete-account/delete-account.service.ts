import { Injectable, Logger } from '@nestjs/common';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';

@Injectable()
export class DeleteAccountService {
  private readonly logger = new Logger(DeleteAccountService.name);

  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(id: string): Promise<void> {
    const account = await this.accountRepository.findById(id);

    if (!account) {
      throw new AccountNotFoundException(id);
    }

    await this.accountRepository.delete(id);

    this.logger.log(`Account deleted: ${id}`);
  }
}
