export interface AccountUpdatedEvent {
  eventType: 'account.updated.v1';
  timestamp: string;
  payload: {
    accountId: string;
    status?: string;
    type?: string;
    givenName?: string;
    familyName?: string;
  };
}

export const AccountUpdatedEventType = 'account.updated.v1';
