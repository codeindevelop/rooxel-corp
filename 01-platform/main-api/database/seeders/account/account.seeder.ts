// ROOXEL Main API - Account Seeder
// Seeds user account profiles (base system accounts)

import { PrismaClient } from '@prisma/client';

export async function seedAccounts(prisma: PrismaClient): Promise<void> {
  console.log('  📝 Seeding base accounts...');

  // This seeder now only creates base system accounts
  // Admin, Super Admin, and Test User accounts are created by dedicated seeders
  // that read from environment configuration

  const accounts = [
    // System accounts that are not user accounts
    // Add any system/service accounts here if needed
  ];

  for (const account of accounts) {
    await prisma.account.upsert({
      where: { id: account.id },
      update: account,
      create: account,
    });
  }

  console.log(`  ✅ Seeded ${accounts.length} base accounts`);
}