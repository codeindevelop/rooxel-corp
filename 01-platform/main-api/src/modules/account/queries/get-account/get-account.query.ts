import { Injectable } from '@nestjs/common';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';

@Injectable()
export class GetAccountQuery {
  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(id: string) {
    const account = await this.accountRepository.findById(id);

    if (!account) {
      throw new AccountNotFoundException(id);
    }

    return account;
  }
}
