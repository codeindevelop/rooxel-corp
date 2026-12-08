import { ConflictException } from '@nestjs/common';

export class AccountAlreadyExistsException extends ConflictException {
  constructor(identityId: string) {
    super(`Account already exists for identity: ${identityId}`);
  }
}
