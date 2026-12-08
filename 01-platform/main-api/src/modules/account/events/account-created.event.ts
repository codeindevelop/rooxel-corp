export interface AccountCreatedEvent {
  eventType: 'account.created.v1';
  timestamp: string;
  payload: {
    accountId: string;
    identityId: string;
    status: string;
    type: string;
  };
}

export const AccountCreatedEventType = 'account.created.v1';
