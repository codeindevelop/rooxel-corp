// ROOXEL Main API - Super Admin Seeder
// Creates the Super Admin account from environment configuration

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

export interface SuperAdminSeederConfig {
  email: string;
  password: string;
  mobileNumber?: string;
  firstName: string;
  lastName: string;
}

export async function seedSuperAdmin(
  prisma: PrismaClient,
  config: SuperAdminSeederConfig,
): Promise<void> {
  console.log('  📝 Seeding Super Admin...');

  // Validate required configuration
  if (!config.email || !config.password) {
    console.log(
      '  ⚠️  Super Admin seeder skipped: SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required',
    );
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(config.email)) {
    console.log(
      `  ⚠️  Super Admin seeder skipped: Invalid email format: ${config.email}`,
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
        `  ℹ️  Super Admin identity already exists: ${existingIdentity.id}`,
      );
      identityId = existingIdentity.id;

      // Verify the identity has the correct configuration
      // Note: We do NOT update the password or other fields to preserve existing account
      // This is a safety measure to prevent accidental credential reset
    } else {
      // Create new identity with organization type (platform_admin role)
      const identity = await prisma.identity.create({
        data: {
          email: config.email,
          username: config.email.split('@')[0], // Use email prefix as username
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
      console.log(`  ✅ Super Admin identity created: ${identityId}`);
    }

    // Create or update account with organization type (grants platform_admin role)
    const existingAccount = await prisma.account.findUnique({
      where: { identityId },
    });

    if (existingAccount) {
      console.log(
        `  ℹ️  Super Admin account already exists: ${existingAccount.id}`,
      );
    } else {
      const account = await prisma.account.create({
        data: {
          identityId,
          status: 'active',
          type: 'organization', // This grants platform_admin role per authorization service
          givenName: config.firstName,
          familyName: config.lastName,
          middleName: null,
          preferredName: config.firstName,
          avatarUrl: null,
          bio: 'Super Administrator account',
          website: null,
          company: 'ROOXEL',
          jobTitle: 'Super Administrator',
          suspensionReason: null,
          suspendedUntil: null,
          closureReason: null,
          closedAt: null,
        },
      });
      console.log(`  ✅ Super Admin account created: ${account.id}`);
    }

    // Create or update credential (password hash)
    // Note: We only create if not exists to avoid password reset
    const existingCredential = await prisma.credential.findUnique({
      where: { identityId },
    });

    if (existingCredential) {
      console.log(`  ℹ️  Super Admin credential already exists`);
    } else {
      await prisma.credential.create({
        data: {
          identityId,
          passwordHash,
        },
      });
      console.log(`  ✅ Super Admin credential created`);
    }

    console.log(`  ✅ Super Admin seeding completed for: ${config.email}`);
  } catch (error) {
    console.error('  ❌ Super Admin seeding failed:', error);
    throw error;
  }
}

/**
 * Creates seeder config from environment variables
 * This function reads from the centralized configuration system
 */
export function createSuperAdminSeederConfig(): SuperAdminSeederConfig {
  return {
    email: process.env.SUPER_ADMIN_EMAIL ?? '',
    password: process.env.SUPER_ADMIN_PASSWORD ?? '',
    mobileNumber: process.env.SUPER_ADMIN_MOBILE_NUMBER || undefined,
    firstName: process.env.SUPER_ADMIN_FIRST_NAME ?? 'Super',
    lastName: process.env.SUPER_ADMIN_LAST_NAME ?? 'Admin',
  };
}