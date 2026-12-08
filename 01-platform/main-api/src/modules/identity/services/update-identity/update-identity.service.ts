import { Injectable, Logger } from '@nestjs/common';
import {
  IdentityRepository,
  UpdateIdentityData,
} from '../../repositories/contracts/identity.repository.js';
import { IdentityNotFoundException } from '../../exceptions/identity-not-found.exception.js';
import { IdentityAlreadyExistsException } from '../../exceptions/identity-already-exists.exception.js';

@Injectable()
export class UpdateIdentityService {
  private readonly logger = new Logger(UpdateIdentityService.name);

  constructor(private readonly identityRepository: IdentityRepository) {}

  async execute(id: string, data: UpdateIdentityData) {
    const existingIdentity = await this.identityRepository.findById(id);

    if (!existingIdentity) {
      throw new IdentityNotFoundException(id);
    }

    if (data.email || data.username) {
      const conflictIdentity =
        await this.identityRepository.findByEmailOrUsername(
          data.email ?? '',
          data.username ?? '',
        );

      if (conflictIdentity && conflictIdentity.id !== id) {
        if (conflictIdentity.email === data.email) {
          throw new IdentityAlreadyExistsException('email', data.email);
        }
        throw new IdentityAlreadyExistsException('username', data.username!);
      }
    }

    const identity = await this.identityRepository.update(id, data);

    this.logger.log(`Identity updated: ${identity.id}`);

    return identity;
  }
}
