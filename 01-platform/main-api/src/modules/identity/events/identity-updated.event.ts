export interface IdentityUpdatedEvent {
  eventType: 'identity.updated.v1';
  timestamp: string;
  payload: {
    identityId: string;
    email?: string;
    username?: string;
    displayName?: string;
  };
}

export const IdentityUpdatedEventType = 'identity.updated.v1';
