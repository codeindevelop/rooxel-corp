export interface IdentityCreatedEvent {
  eventType: 'identity.created.v1';
  timestamp: string;
  payload: {
    identityId: string;
    email: string;
    username: string;
    displayName: string;
  };
}

export const IdentityCreatedEventType = 'identity.created.v1';
