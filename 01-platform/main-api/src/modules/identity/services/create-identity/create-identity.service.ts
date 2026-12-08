import { Injectable, Logger } from '@nestjs/common';
import {
  IdentityRepository,
  CreateIdentityData,
} from '../../repositories/contracts/identity.repository.js';
import { IdentityAlreadyExistsException } from '../../exceptions/identity-already-exists.exception.js';

@Injectable()
export class CreateIdentityService {
  private readonly logger = new Logger(CreateIdentityService.name);

  constructor(private readonly identityRepository: IdentityRepository) {}

  async execute(data: CreateIdentityData) {
    const existingIdentity =
      await this.identityRepository.findByEmailOrUsername(
        data.email,
        data.username,
      );

    if (existingIdentity) {
      if (existingIdentity.email === data.email) {
        throw new IdentityAlreadyExistsException('email', data.email);
      }
      throw new IdentityAlreadyExistsException('username', data.username);
    }

    const identity = await this.identityRepository.create(data);

    this.logger.log(`Identity created: ${identity.id}`);

    return identity;
  }
}
