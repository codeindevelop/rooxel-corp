// ROOXEL Identity Platform - OAuth Client Seeder
// Seeds OAuth client applications

import { PrismaClient } from '@prisma/client';

export async function seedOAuthClients(prisma: PrismaClient): Promise<void> {
  console.log('  📝 Seeding OAuth clients...');

  const clients = [
    {
      id: 'oauth-client-web',
      clientId: 'rooxel-web',
      clientSecret: 'web-secret-change-in-production',
      name: 'ROOXEL Web Application',
      description: 'Main web application for ROOXEL platform',
      type: 'confidential',
      redirectUris: ['http://localhost:3000/callback', 'https://rooxel.com/callback'],
      grantTypes: ['authorization_code', 'refresh_token'],
      scopes: ['openid', 'profile', 'email', 'phone', 'offline_access'],
      allowedOrigins: 'http://localhost:3000,https://rooxel.com',
      requirePkce: true,
      tokenEndpointAuthMethod: 'client_secret_basic',
      accessTokenTtl: 3600,
      refreshTokenTtl: 2592000,
    },
    {
      id: 'oauth-client-mobile',
      clientId: 'rooxel-mobile',
      clientSecret: null,
      name: 'ROOXEL Mobile Application',
      description: 'Mobile application for ROOXEL platform',
      type: 'public',
      redirectUris: ['rooxel://callback', 'https://rooxel.com/mobile/callback'],
      grantTypes: ['authorization_code', 'refresh_token'],
      scopes: ['openid', 'profile', 'email', 'phone', 'offline_access'],
      allowedOrigins: null,
      requirePkce: true,
      tokenEndpointAuthMethod: 'none',
      accessTokenTtl: 3600,
      refreshTokenTtl: 2592000,
    },
  ];

  for (const client of clients) {
    await prisma.oAuthClient.upsert({
      where: { id: client.id },
      update: client,
      create: client,
    });
  }

  console.log(`  ✅ Seeded ${clients.length} OAuth clients`);
}