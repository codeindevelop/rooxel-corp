import { Injectable } from '@nestjs/common';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';
import { IdentityNotFoundException } from '../../exceptions/identity-not-found.exception.js';

@Injectable()
export class GetIdentityQuery {
  constructor(private readonly identityRepository: IdentityRepository) {}

  async execute(id: string) {
    const identity = await this.identityRepository.findById(id);

    if (!identity) {
      throw new IdentityNotFoundException(id);
    }

    return identity;
  }
}
