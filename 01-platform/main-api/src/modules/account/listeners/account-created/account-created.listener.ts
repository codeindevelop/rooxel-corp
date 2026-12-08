import { Injectable } from '@nestjs/common';
import {
  AccountCreatedEvent,
  AccountCreatedEventType,
} from '../../events/account-created.event.js';

@Injectable()
export class AccountCreatedListener {
  async handle(event: AccountCreatedEvent): Promise<void> {
    // Handle account created event
    console.log(`Account created: ${event.payload.accountId}`);
  }

  getEventType(): string {
    return AccountCreatedEventType;
  }
}
