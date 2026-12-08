// ROOXEL Main API - Test User Seeder
// Creates a Test User account from environment configuration

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

export interface TestUserSeederConfig {
  enabled: boolean;
  email: string;
  password: string;
  mobileNumber?: string;
  firstName: string;
  lastName: string;
}

export async function seedTestUser(
  prisma: PrismaClient,
  config: TestUserSeederConfig,
): Promise<void> {
  console.log('  📝 Seeding Test User...');

  // Check if seeder is enabled
  if (!config.enabled) {
    console.log('  ⏭️  Test User seeder disabled (TEST_USER_SEED_ENABLED=false)');
    return;
  }

  // Validate required configuration
  if (!config.email || !config.password) {
    console.log(
      '  ⚠️  Test User seeder skipped: TEST_USER_EMAIL and TEST_USER_PASSWORD are required when enabled',
    );
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(config.email)) {
    console.log(
      `  ⚠️  Test User seeder skipped: Invalid email format: ${config.email}`,
    );
    return;
  }

  // Safety check: Don't create test users in production
  if (process.env.NODE_ENV === 'production') {
    console.log(
      '  ⚠️  Test User seeder skipped: Test users are not created in production',
    );
    return;
  }

  // Hash password using bcrypt with rounds from security config (default 12)
  const bcryptRounds = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);
  const passwordHash = await bcrypt.hash(config.password, bcryptRounds);

  try {
    // Check if identity already exists
    const existingIdentity = await prisma.identity.findUnique({
      where: { email: config.email },
    });

    let identityId: string;

    if (existingIdentity) {
      console.log(
        `  ℹ️  Test User identity already exists: ${existingIdentity.id}`,
      );
      identityId = existingIdentity.id;
    } else {
      // Create new identity with personal type (regular user role)
      const identity = await prisma.identity.create({
        data: {
          email: config.email,
          username: config.email.split('@')[0],
          displayName: `${config.firstName} ${config.lastName}`,
          phoneNumber: config.mobileNumber ?? null,
          locale: 'en',
          timezone: 'Asia/Tehran',
          status: 'active',
          emailVerified: true,
          phoneVerified: false,
          mfaEnabled: false,
        },
      });
      identityId = identity.id;
      console.log(`  ✅ Test User identity created: ${identityId}`);
    }

    // Create or update account with personal type (regular user role)
    const existingAccount = await prisma.account.findUnique({
      where: { identityId },
    });

    if (existingAccount) {
      console.log(
        `  ℹ️  Test User account already exists: ${existingAccount.id}`,
      );
    } else {
      const account = await prisma.account.create({
        data: {
          identityId,
          status: 'active',
          type: 'personal', // Regular user role
          givenName: config.firstName,
          familyName: config.lastName,
          middleName: null,
          preferredName: config.firstName,
          avatarUrl: null,
          bio: 'Test user account for development',
          website: null,
          company: null,
          jobTitle: null,
          suspensionReason: null,
          suspendedUntil: null,
          closureReason: null,
          closedAt: null,
        },
      });
      console.log(`  ✅ Test User account created: ${account.id}`);
    }

    // Create or update credential (password hash)
    const existingCredential = await prisma.credential.findUnique({
      where: { identityId },
    });

    if (existingCredential) {
      console.log(`  ℹ️  Test User credential already exists`);
    } else {
      await prisma.credential.create({
        data: {
          identityId,
          passwordHash,
        },
      });
      console.log(`  ✅ Test User credential created`);
    }

    console.log(`  ✅ Test User seeding completed for: ${config.email}`);
  } catch (error) {
    console.error('  ❌ Test User seeding failed:', error);
    throw error;
  }
}

/**
 * Creates seeder config from environment variables
 */
export function createTestUserSeederConfig(): TestUserSeederConfig {
  return {
    enabled: process.env.TEST_USER_SEED_ENABLED !== 'false',
    email: process.env.TEST_USER_EMAIL ?? '',
    password: process.env.TEST_USER_PASSWORD ?? '',
    mobileNumber: process.env.TEST_USER_MOBILE_NUMBER || undefined,
    firstName: process.env.TEST_USER_FIRST_NAME ?? 'Test',
    lastName: process.env.TEST_USER_LAST_NAME ?? 'User',
  };
}