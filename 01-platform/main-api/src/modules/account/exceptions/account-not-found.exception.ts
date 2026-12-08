import { NotFoundException } from '@nestjs/common';

export class AccountNotFoundException extends NotFoundException {
  constructor(identifier: string) {
    super(`Account not found: ${identifier}`);
  }
}
