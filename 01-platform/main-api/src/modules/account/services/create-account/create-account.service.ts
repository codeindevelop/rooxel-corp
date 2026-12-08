import { Injectable, Logger } from '@nestjs/common';
import {
  AccountRepository,
  CreateAccountData,
} from '../../repositories/contracts/account.repository.js';
import { IdentityRepository } from '../../../identity/repositories/contracts/identity.repository.js';
import { AccountAlreadyExistsException } from '../../exceptions/account-already-exists.exception.js';
import { IdentityNotFoundException } from '../../../identity/exceptions/identity-not-found.exception.js';

@Injectable()
export class CreateAccountService {
  private readonly logger = new Logger(CreateAccountService.name);

  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly identityRepository: IdentityRepository,
  ) {}

  async execute(data: CreateAccountData) {
    const identity = await this.identityRepository.findById(data.identityId);

    if (!identity) {
      throw new IdentityNotFoundException(data.identityId);
    }

    const existingAccount = await this.accountRepository.findByIdentityId(
      data.identityId,
    );

    if (existingAccount) {
      throw new AccountAlreadyExistsException(data.identityId);
    }

    const account = await this.accountRepository.create(data);

    this.logger.log(
      `Account created: ${account.id} for identity: ${data.identityId}`,
    );

    return account;
  }
}
