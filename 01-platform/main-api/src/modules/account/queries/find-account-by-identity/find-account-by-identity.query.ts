import { Injectable } from '@nestjs/common';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';

@Injectable()
export class FindAccountByIdentityQuery {
  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(identityId: string) {
    return this.accountRepository.findByIdentityId(identityId);
  }
}
