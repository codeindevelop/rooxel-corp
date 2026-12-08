import { Injectable } from '@nestjs/common';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';

@Injectable()
export class FindIdentityByEmailQuery {
  constructor(private readonly identityRepository: IdentityRepository) {}

  async execute(email: string) {
    return this.identityRepository.findByEmail(email);
  }
}
