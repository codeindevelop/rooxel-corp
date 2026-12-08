// ROOXEL Main API - Credential Seeder
// Seeds password hashes and credential records (base system credentials)

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

export async function seedCredentials(prisma: PrismaClient): Promise<void> {
  console.log('  📝 Seeding base credentials...');

  // This seeder now only creates base system credentials
  // Admin, Super Admin, and Test User credentials are created by dedicated seeders
  // that read from environment configuration

  const credentials: Array<{
    id: string;
    identityId: string;
    passwordHash: string;
  }> = [
    // System credentials that are not user credentials
    // Add any system/service credentials here if needed
  ];

  for (const credential of credentials) {
    await prisma.credential.upsert({
      where: { id: credential.id },
      update: credential,
      create: credential,
    });
  }

  console.log(`  ✅ Seeded ${credentials.length} base credentials`);
}