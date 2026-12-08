import { Injectable } from '@nestjs/common';

export interface SendIdentityWelcomeMessageJobData {
  identityId: string;
  email: string;
  displayName: string;
}

@Injectable()
export class SendIdentityWelcomeMessageJob {
  async execute(data: SendIdentityWelcomeMessageJobData): Promise<void> {
    // This job would be triggered by the identity.created event
    // It publishes a messaging request to Kafka for the Messaging service to handle
    // The actual email/SMS sending is done by the dedicated Messaging service
    console.log(`Sending welcome message to identity: ${data.identityId}`);
  }
}
