// ROOXEL Main API - Identity Seeder
// Seeds core identity records (base system identities)

import { PrismaClient } from '@prisma/client';

export async function seedIdentities(prisma: PrismaClient): Promise<void> {
  console.log('  📝 Seeding base identities...');

  // This seeder now only creates base system identities
  // Admin, Super Admin, and Test User are created by dedicated seeders
  // that read from environment configuration

  const identities = [
    // System identities that are not user accounts
    // Add any system/service identities here if needed
  ];

  for (const identity of identities) {
    await prisma.identity.upsert({
      where: { id: identity.id },
      update: identity,
      create: identity,
    });
  }

  console.log(`  ✅ Seeded ${identities.length} base identities`);
}