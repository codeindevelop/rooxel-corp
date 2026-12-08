export interface IdentityDeletedEvent {
  eventType: 'identity.deleted.v1';
  timestamp: string;
  payload: {
    identityId: string;
  };
}

export const IdentityDeletedEventType = 'identity.deleted.v1';
