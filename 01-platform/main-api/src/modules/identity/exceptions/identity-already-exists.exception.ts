import { ConflictException } from '@nestjs/common';

export class IdentityAlreadyExistsException extends ConflictException {
  constructor(field: string, value: string) {
    super(
      `${field.charAt(0).toUpperCase() + field.slice(1)} already exists: ${value}`,
    );
  }
}
