import { NotFoundException } from '@nestjs/common';

export class IdentityNotFoundException extends NotFoundException {
  constructor(identifier: string) {
    super(`Identity not found: ${identifier}`);
  }
}
