export interface AccountClosedEvent {
  eventType: 'account.closed.v1';
  timestamp: string;
  payload: {
    accountId: string;
    reason: string;
    details?: string;
  };
}

export const AccountClosedEventType = 'account.closed.v1';
