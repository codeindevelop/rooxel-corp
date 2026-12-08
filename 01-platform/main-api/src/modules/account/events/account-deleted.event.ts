export interface AccountDeletedEvent {
  eventType: 'account.deleted.v1';
  timestamp: string;
  payload: {
    accountId: string;
  };
}

export const AccountDeletedEventType = 'account.deleted.v1';
