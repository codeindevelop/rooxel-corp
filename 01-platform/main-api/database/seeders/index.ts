// ROOXEL Main API - Database Seeders Entry Point
// This file orchestrates all individual seeders

import { PrismaClient } from '@prisma/client';
import { seedIdentities } from './identity/identity.seeder.js';
import { seedAccounts } from './account/account.seeder.js';
import { seedCredentials } from './credential/credential.seeder.js';
import { seedOAuthClients } from './oauth-client/oauth-client.seeder.js';
import { seedDevelopmentData } from './development/development.seeder.js';
import { seedSuperAdmin, createSuperAdminSeederConfig } from './super-admin/super-admin.seeder.js';
import { seedAdmin, createAdminSeederConfig } from './admin/admin.seeder.js';
import { seedTestUser, createTestUserSeederConfig } from './test-user/test-user.seeder.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Seed in dependency order
    await seedIdentities(prisma);
    await seedAccounts(prisma);
    await seedCredentials(prisma);
    await seedOAuthClients(prisma);

    // Seed Super Admin (highest privilege)
    await seedSuperAdmin(prisma, createSuperAdminSeederConfig());

    // Seed Admin (if enabled and configured)
    await seedAdmin(prisma, createAdminSeederConfig());

    // Seed Test User (development only, if enabled and configured)
    await seedTestUser(prisma, createTestUserSeederConfig());

    // Development-only data (test users, etc.)
    if (process.env.NODE_ENV !== 'production') {
      await seedDevelopmentData(prisma);
    }

    console.log('✅ Database seeding completed successfully');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });