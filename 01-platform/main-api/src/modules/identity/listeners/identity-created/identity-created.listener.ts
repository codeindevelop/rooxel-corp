import { Injectable } from '@nestjs/common';
import {
  IdentityCreatedEvent,
  IdentityCreatedEventType,
} from '../../events/identity-created.event.js';

@Injectable()
export class IdentityCreatedListener {
  async handle(event: IdentityCreatedEvent): Promise<void> {
    // Handle identity created event
    // e.g., send welcome email, create default settings, etc.
    console.log(`Identity created: ${event.payload.identityId}`);
  }

  getEventType(): string {
    return IdentityCreatedEventType;
  }
}
