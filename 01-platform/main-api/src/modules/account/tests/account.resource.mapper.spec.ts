import { AccountResourceMapper } from '../resources/account/account.resource.mapper.js';
import { Account } from '@prisma/client';

describe('AccountResourceMapper', () => {
  const mockAccount: Account & { identity?: { email: string } } = {
    id: 'account-1',
    identityId: 'identity-1',
    status: 'active',
    type: 'personal',
    givenName: 'John',
    familyName: 'Doe',
    middleName: 'Middle',
    preferredName: 'Johnny',
    avatarUrl: 'https://example.com/avatar.jpg',
    bio: 'Software engineer',
    website: 'https://johndoe.com',
    company: 'Acme Inc.',
    jobTitle: 'Senior Engineer',
    suspensionReason: null,
    suspendedUntil: null,
    closureReason: null,
    closedAt: null,
    createdAt: new Date('2026-01-15T10:30:00.000Z'),
    updatedAt: new Date('2026-01-15T11:30:00.000Z'),
    lastActivityAt: new Date('2026-01-15T12:30:00.000Z'),
    identity: { email: 'john@example.com' },
  };

  it('should map account to resource correctly', () => {
    const resource = AccountResourceMapper.toResource(mockAccount);

    expect(resource.id).toBe(mockAccount.id);
    expect(resource.identityId).toBe(mockAccount.identityId);
    expect(resource.status).toBe(mockAccount.status);
    expect(resource.type).toBe(mockAccount.type);
    expect(resource.givenName).toBe(mockAccount.givenName);
    expect(resource.familyName).toBe(mockAccount.familyName);
    expect(resource.middleName).toBe(mockAccount.middleName);
    expect(resource.preferredName).toBe(mockAccount.preferredName);
    expect(resource.fullName).toBe('John Middle Doe');
    expect(resource.avatarUrl).toBe(mockAccount.avatarUrl);
    expect(resource.bio).toBe(mockAccount.bio);
    expect(resource.website).toBe(mockAccount.website);
    expect(resource.company).toBe(mockAccount.company);
    expect(resource.jobTitle).toBe(mockAccount.jobTitle);
    expect(resource.createdAt).toEqual(mockAccount.createdAt);
    expect(resource.updatedAt).toEqual(mockAccount.updatedAt);
    expect(resource.lastActivityAt).toEqual(mockAccount.lastActivityAt);
  });

  it('should handle null optional fields', () => {
    const accountWithNulls: Account & { identity?: { email: string } } = {
      ...mockAccount,
      givenName: null,
      familyName: null,
      middleName: null,
      preferredName: null,
      avatarUrl: null,
      bio: null,
      website: null,
      company: null,
      jobTitle: null,
      suspensionReason: null,
      suspendedUntil: null,
      closureReason: null,
      closedAt: null,
      lastActivityAt: null,
    };

    const resource = AccountResourceMapper.toResource(accountWithNulls);

    expect(resource.givenName).toBeUndefined();
    expect(resource.familyName).toBeUndefined();
    expect(resource.middleName).toBeUndefined();
    expect(resource.preferredName).toBeUndefined();
    expect(resource.fullName).toBeUndefined();
    expect(resource.avatarUrl).toBeUndefined();
    expect(resource.bio).toBeUndefined();
    expect(resource.website).toBeUndefined();
    expect(resource.company).toBeUndefined();
    expect(resource.jobTitle).toBeUndefined();
    expect(resource.suspensionReason).toBeUndefined();
    expect(resource.suspendedUntil).toBeUndefined();
    expect(resource.closureReason).toBeUndefined();
    expect(resource.closedAt).toBeUndefined();
    expect(resource.lastActivityAt).toBeUndefined();
  });

  it('should map list of accounts', () => {
    const accounts = [
      mockAccount,
      {
        ...mockAccount,
        id: 'account-2',
        identityId: 'identity-2',
        email: 'jane@example.com',
      },
    ];
    const resources = AccountResourceMapper.toResourceList(accounts);

    expect(resources).toHaveLength(2);
    expect(resources[0].id).toBe('account-1');
    expect(resources[1].id).toBe('account-2');
  });
});
