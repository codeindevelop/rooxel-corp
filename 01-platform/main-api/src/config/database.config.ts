import { registerAs } from '@nestjs/config';

/**
 * Development-only fallback connection string.
 *
 * Used when `DATABASE_URL` is not present in the process environment
 * (local development without a `.env` file). Production must always supply
 * `DATABASE_URL` explicitly.
 *
 * This constant is shared with `prisma.config.ts` so the Prisma CLI and the
 * application resolve the same development database.
 */
export const DEV_DATABASE_URL =
  'postgresql://identity_dev_user:identity_dev_password_change_in_production@localhost:5432/identity_dev?schema=public';

export interface DatabaseConfig {
  url: string;
  prismaUrl: string | undefined;
  maxConnections: number;
  ssl: boolean;
  schemas: {
    protocol: string;
    account: string;
    session: string;
    admin: string;
    worker: string;
    security: string;
  };
  pool: {
    min: number;
    max: number;
    idleTimeoutMs: number;
    connectionTimeoutMs: number;
  };
}

export default registerAs('database', (): DatabaseConfig => {
  const url = process.env.DATABASE_URL ?? DEV_DATABASE_URL;
  const prismaUrl = process.env.DATABASE_PRISMA_URL || undefined;

  return {
    url,
    prismaUrl,
    maxConnections: parseInt(process.env.DATABASE_MAX_CONNECTIONS ?? '100', 10),
    ssl: process.env.DATABASE_SSL === 'true',
    schemas: {
      protocol: 'protocol',
      account: 'account',
      session: 'session',
      admin: 'admin',
      worker: 'worker',
      security: 'security',
    },
    pool: {
      min: parseInt(process.env.DATABASE_POOL_MIN ?? '2', 10),
      max: parseInt(process.env.DATABASE_MAX_CONNECTIONS ?? '100', 10),
      idleTimeoutMs: parseInt(
        process.env.DATABASE_IDLE_TIMEOUT_MS ?? '30000',
        10,
      ),
      connectionTimeoutMs: parseInt(
        process.env.DATABASE_CONNECTION_TIMEOUT_MS ?? '10000',
        10,
      ),
    },
  };
});
