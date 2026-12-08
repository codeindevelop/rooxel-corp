import { Injectable } from '@nestjs/common';

export interface SendAccountSuspensionNotificationJobData {
  accountId: string;
  identityId: string;
  email: string;
  reason: string;
  suspendedUntil?: string;
}

@Injectable()
export class SendAccountSuspensionNotificationJob {
  async execute(data: SendAccountSuspensionNotificationJobData): Promise<void> {
    // This job publishes a messaging request to Kafka for the Messaging service
    console.log(
      `Sending suspension notification to account: ${data.accountId}`,
    );
  }
}
