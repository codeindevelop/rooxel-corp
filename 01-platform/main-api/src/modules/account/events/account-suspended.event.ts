export interface AccountSuspendedEvent {
  eventType: 'account.suspended.v1';
  timestamp: string;
  payload: {
    accountId: string;
    reason: string;
    suspendedUntil?: string;
  };
}

export const AccountSuspendedEventType = 'account.suspended.v1';
