// ROOXEL Main API - Admin Seeder
// Creates an Admin account from environment configuration

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

export interface AdminSeederConfig {
  enabled: boolean;
  email: string;
  password: string;
  mobileNumber?: string;
  firstName: string;
  lastName: string;
}

export async function seedAdmin(
  prisma: PrismaClient,
  config: AdminSeederConfig,
): Promise<void> {
  console.log('  📝 Seeding Admin...');

  // Check if seeder is enabled
  if (!config.enabled) {
    console.log('  ⏭️  Admin seeder disabled (ADMIN_SEED_ENABLED=false)');
    return;
  }

  // Validate required configuration
  if (!config.email || !config.password) {
    console.log(
      '  ⚠️  Admin seeder skipped: ADMIN_EMAIL and ADMIN_PASSWORD are required when enabled',
    );
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(config.email)) {
    console.log(
      `  ⚠️  Admin seeder skipped: Invalid email format: ${config.email}`,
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
      console.log(`  ℹ️  Admin identity already exists: ${existingIdentity.id}`);
      identityId = existingIdentity.id;
    } else {
      // Create new identity with organization type (admin role)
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
      console.log(`  ✅ Admin identity created: ${identityId}`);
    }

    // Create or update account with organization type (grants admin role)
    const existingAccount = await prisma.account.findUnique({
      where: { identityId },
    });

    if (existingAccount) {
      console.log(`  ℹ️  Admin account already exists: ${existingAccount.id}`);
    } else {
      const account = await prisma.account.create({
        data: {
          identityId,
          status: 'active',
          type: 'organization', // This grants admin role per authorization service
          givenName: config.firstName,
          familyName: config.lastName,
          middleName: null,
          preferredName: config.firstName,
          avatarUrl: null,
          bio: 'Administrator account',
          website: null,
          company: 'ROOXEL',
          jobTitle: 'Administrator',
          suspensionReason: null,
          suspendedUntil: null,
          closureReason: null,
          closedAt: null,
        },
      });
      console.log(`  ✅ Admin account created: ${account.id}`);
    }

    // Create or update credential (password hash)
    const existingCredential = await prisma.credential.findUnique({
      where: { identityId },
    });

    if (existingCredential) {
      console.log(`  ℹ️  Admin credential already exists`);
    } else {
      await prisma.credential.create({
        data: {
          identityId,
          passwordHash,
        },
      });
      console.log(`  ✅ Admin credential created`);
    }

    console.log(`  ✅ Admin seeding completed for: ${config.email}`);
  } catch (error) {
    console.error('  ❌ Admin seeding failed:', error);
    throw error;
  }
}

/**
 * Creates seeder config from environment variables
 */
export function createAdminSeederConfig(): AdminSeederConfig {
  return {
    enabled: process.env.ADMIN_SEED_ENABLED !== 'false',
    email: process.env.ADMIN_EMAIL ?? '',
    password: process.env.ADMIN_PASSWORD ?? '',
    mobileNumber: process.env.ADMIN_MOBILE_NUMBER || undefined,
    firstName: process.env.ADMIN_FIRST_NAME ?? 'Admin',
    lastName: process.env.ADMIN_LAST_NAME ?? 'User',
  };
}