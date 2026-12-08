// ROOXEL Main API - Development Data Seeder
// Seeds additional development-only data
// This seeder ONLY runs in non-production environments

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

export async function seedDevelopmentData(prisma: PrismaClient): Promise<void> {
  console.log('  📝 Seeding development data...');

  if (process.env.NODE_ENV === 'production') {
    console.log('  ⏭️  Skipping development data in production');
    return;
  }

  const bcryptRounds = 12;
  const testPasswordHash = await bcrypt.hash('test123', bcryptRounds);

  // Create additional test identities for development testing
  const testIdentities = [
    {
      id: 'identity-test-1',
      email: 'test1@example.com',
      username: 'testuser1',
      displayName: 'Test User 1',
      phoneNumber: null,
      locale: 'en',
      timezone: 'UTC',
      status: 'active',
      emailVerified: true,
      phoneVerified: false,
      mfaEnabled: false,
    },
    {
      id: 'identity-test-2',
      email: 'test2@example.com',
      username: 'testuser2',
      displayName: 'Test User 2',
      phoneNumber: null,
      locale: 'en',
      timezone: 'UTC',
      status: 'active',
      emailVerified: true,
      phoneVerified: false,
      mfaEnabled: false,
    },
    {
      id: 'identity-test-3',
      email: 'test3@example.com',
      username: 'testuser3',
      displayName: 'Test User 3',
      phoneNumber: null,
      locale: 'en',
      timezone: 'UTC',
      status: 'suspended',
      emailVerified: true,
      phoneVerified: false,
      mfaEnabled: false,
    },
  ];

  for (const identity of testIdentities) {
    await prisma.identity.upsert({
      where: { id: identity.id },
      update: identity,
      create: identity,
    });
  }

  // Create test accounts
  const testAccounts = [
    {
      id: 'account-test-1',
      identityId: 'identity-test-1',
      status: 'active',
      type: 'personal',
      givenName: 'Test',
      familyName: 'User1',
      middleName: null,
      preferredName: 'Test1',
      avatarUrl: null,
      bio: 'Test account 1',
      website: null,
      company: null,
      jobTitle: null,
      suspensionReason: null,
      suspendedUntil: null,
      closureReason: null,
      closedAt: null,
    },
    {
      id: 'account-test-2',
      identityId: 'identity-test-2',
      status: 'active',
      type: 'personal',
      givenName: 'Test',
      familyName: 'User2',
      middleName: null,
      preferredName: 'Test2',
      avatarUrl: null,
      bio: 'Test account 2',
      website: null,
      company: null,
      jobTitle: null,
      suspensionReason: null,
      suspendedUntil: null,
      closureReason: null,
      closedAt: null,
    },
    {
      id: 'account-test-3',
      identityId: 'identity-test-3',
      status: 'suspended',
      type: 'personal',
      givenName: 'Test',
      familyName: 'User3',
      middleName: null,
      preferredName: 'Test3',
      avatarUrl: null,
      bio: 'Suspended test account',
      website: null,
      company: null,
      jobTitle: null,
      suspensionReason: 'Test suspension',
      suspendedUntil: null,
      closureReason: null,
      closedAt: null,
    },
  ];

  for (const account of testAccounts) {
    await prisma.account.upsert({
      where: { id: account.id },
      update: account,
      create: account,
    });
  }

  // Create test credentials
  const testCredentials = [
    {
      id: 'credential-test-1',
      identityId: 'identity-test-1',
      passwordHash: testPasswordHash,
    },
    {
      id: 'credential-test-2',
      identityId: 'identity-test-2',
      passwordHash: testPasswordHash,
    },
    {
      id: 'credential-test-3',
      identityId: 'identity-test-3',
      passwordHash: testPasswordHash,
    },
  ];

  for (const credential of testCredentials) {
    await prisma.credential.upsert({
      where: { id: credential.id },
      update: credential,
      create: credential,
    });
  }

  console.log(
    `  ✅ Seeded ${testIdentities.length} test identities, ${testAccounts.length} test accounts, ${testCredentials.length} test credentials`,
  );
}