// ROOXEL Identity Platform - Database Seeder
// Run with: npm run prisma:seed

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create a default admin identity
  const adminEmail = 'admin@rooxel.com';
  const adminPassword = 'Admin@123456';

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  // Upsert admin identity
  const adminIdentity = await prisma.identity.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      username: 'admin',
      displayName: 'Platform Administrator',
      status: 'active',
      emailVerified: true,
      locale: 'en',
      timezone: 'UTC',
    },
  });

  console.log(`✅ Admin identity created: ${adminIdentity.id}`);

  // Create admin account
  const adminAccount = await prisma.account.upsert({
    where: { identityId: adminIdentity.id },
    update: {},
    create: {
      identityId: adminIdentity.id,
      status: 'active',
      type: 'organization',
      givenName: 'Platform',
      familyName: 'Administrator',
    },
  });

  console.log(`✅ Admin account created: ${adminAccount.id}`);

  // Create admin credential
  await prisma.credential.upsert({
    where: { identityId: adminIdentity.id },
    update: { passwordHash },
    create: {
      identityId: adminIdentity.id,
      passwordHash,
    },
  });

  console.log(`✅ Admin credential created`);

  // Create a default OAuth client for development
  const devClient = await prisma.oAuthClient.upsert({
    where: { clientId: 'rooxel-web-dev' },
    update: {},
    create: {
      clientId: 'rooxel-web-dev',
      clientSecret: 'dev-secret-change-in-production',
      name: 'ROOXEL Web App (Development)',
      description: 'Main web application for ROOXEL platform - development',
      type: 'confidential',
      redirectUris: [
        'http://localhost:3000/callback',
        'http://localhost:3001/callback',
      ],
      grantTypes: ['authorization_code', 'refresh_token'],
      scopes: ['openid', 'profile', 'email', 'phone', 'offline_access'],
      allowedOrigins: 'http://localhost:3000,http://localhost:3001',
      requirePkce: true,
      tokenEndpointAuthMethod: 'client_secret_basic',
      accessTokenTtl: 3600,
      refreshTokenTtl: 2592000,
    },
  });

  console.log(`✅ Development OAuth client created: ${devClient.clientId}`);

  // Create a test user identity
  const testEmail = 'test@rooxel.com';
  const testPassword = 'Test@123456';

  const testPasswordHash = await bcrypt.hash(testPassword, 12);

  const testIdentity = await prisma.identity.upsert({
    where: { email: testEmail },
    update: {},
    create: {
      email: testEmail,
      username: 'testuser',
      displayName: 'Test User',
      status: 'active',
      emailVerified: true,
      locale: 'en',
      timezone: 'UTC',
    },
  });

  console.log(`✅ Test identity created: ${testIdentity.id}`);

  const testAccount = await prisma.account.upsert({
    where: { identityId: testIdentity.id },
    update: {},
    create: {
      identityId: testIdentity.id,
      status: 'active',
      type: 'personal',
      givenName: 'Test',
      familyName: 'User',
    },
  });

  console.log(`✅ Test account created: ${testAccount.id}`);

  await prisma.credential.upsert({
    where: { identityId: testIdentity.id },
    update: { passwordHash: testPasswordHash },
    create: {
      identityId: testIdentity.id,
      passwordHash: testPasswordHash,
    },
  });

  console.log(`✅ Test credential created`);

  console.log('🎉 Database seed completed successfully!');
  console.log('');
  console.log('📋 Default credentials:');
  console.log(`   Admin: ${adminEmail} / ${adminPassword}`);
  console.log(`   Test:  ${testEmail} / ${testPassword}`);
  console.log(`   OAuth Client ID: ${devClient.clientId}`);
  console.log(`   OAuth Client Secret: ${devClient.clientSecret}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
