import { Injectable, Logger } from '@nestjs/common';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';
import { IdentityNotFoundException } from '../../exceptions/identity-not-found.exception.js';

@Injectable()
export class DeleteIdentityService {
  private readonly logger = new Logger(DeleteIdentityService.name);

  constructor(private readonly identityRepository: IdentityRepository) {}

  async execute(id: string): Promise<void> {
    const existingIdentity = await this.identityRepository.findById(id);

    if (!existingIdentity) {
      throw new IdentityNotFoundException(id);
    }

    await this.identityRepository.delete(id);

    this.logger.log(`Identity deleted: ${id}`);
  }
}
