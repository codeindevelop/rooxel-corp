export interface AccountReactivatedEvent {
  eventType: 'account.reactivated.v1';
  timestamp: string;
  payload: {
    accountId: string;
    reason?: string;
  };
}

export const AccountReactivatedEventType = 'account.reactivated.v1';
