import { IdentityResourceMapper } from '../resources/identity/identity.resource.mapper.js';
import { Identity } from '@prisma/client';

describe('IdentityResourceMapper', () => {
  const mockIdentity: Identity = {
    id: 'identity-1',
    email: 'test@example.com',
    username: 'testuser',
    displayName: 'Test User',
    phoneNumber: '+15551234567',
    locale: 'en',
    timezone: 'UTC',
    status: 'active',
    emailVerified: true,
    phoneVerified: false,
    mfaEnabled: true,
    createdAt: new Date('2026-01-15T10:30:00.000Z'),
    updatedAt: new Date('2026-01-15T11:30:00.000Z'),
    lastLoginAt: new Date('2026-01-15T12:30:00.000Z'),
  };

  it('should map identity to resource correctly', () => {
    const resource = IdentityResourceMapper.toResource(mockIdentity);

    expect(resource.id).toBe(mockIdentity.id);
    expect(resource.email).toBe(mockIdentity.email);
    expect(resource.username).toBe(mockIdentity.username);
    expect(resource.displayName).toBe(mockIdentity.displayName);
    expect(resource.phoneNumber).toBe(mockIdentity.phoneNumber);
    expect(resource.locale).toBe(mockIdentity.locale);
    expect(resource.timezone).toBe(mockIdentity.timezone);
    expect(resource.status).toBe(mockIdentity.status);
    expect(resource.emailVerified).toBe(mockIdentity.emailVerified);
    expect(resource.phoneVerified).toBe(mockIdentity.phoneVerified);
    expect(resource.mfaEnabled).toBe(mockIdentity.mfaEnabled);
    expect(resource.createdAt).toEqual(mockIdentity.createdAt);
    expect(resource.updatedAt).toEqual(mockIdentity.updatedAt);
    expect(resource.lastLoginAt).toEqual(mockIdentity.lastLoginAt);
  });

  it('should handle null optional fields', () => {
    const identityWithNulls: Identity = {
      ...mockIdentity,
      phoneNumber: null,
      locale: null,
      timezone: null,
      lastLoginAt: null,
    };

    const resource = IdentityResourceMapper.toResource(identityWithNulls);

    expect(resource.phoneNumber).toBeUndefined();
    expect(resource.locale).toBeUndefined();
    expect(resource.timezone).toBeUndefined();
    expect(resource.lastLoginAt).toBeUndefined();
  });

  it('should map list of identities', () => {
    const identities = [
      mockIdentity,
      { ...mockIdentity, id: 'identity-2', email: 'test2@example.com' },
    ];
    const resources = IdentityResourceMapper.toResourceList(identities);

    expect(resources).toHaveLength(2);
    expect(resources[0].id).toBe('identity-1');
    expect(resources[1].id).toBe('identity-2');
  });
});
