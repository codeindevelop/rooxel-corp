import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'prisma/config';
import { DEV_DATABASE_URL } from './src/config/database.config';

/**
 * Loads environment variables for Prisma CLI commands (`generate`,
 * `migrate dev`, `migrate deploy`, `studio`).
 *
 * Precedence matches the application runtime (see `ConfigModule.forRoot`):
 * process environment > project-root `.env.local` > project-root `.env` >
 * `deploy/<environment>/.env` as a fallback for infrastructure-only setups.
 *
 * Existing process environment variables are never overridden.
 */
function loadEnv(file: string): void {
  if (!existsSync(file)) {
    return;
  }

  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const separator = trimmed.indexOf('=');
    if (separator === -1) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function loadDeployEnv(): void {
  const environment =
    process.env.NODE_ENV === 'production' ? 'production' : 'development';
  const projectRoot = process.cwd();

  loadEnv(join(projectRoot, '.env.local'));
  loadEnv(join(projectRoot, '.env'));
  loadEnv(join(projectRoot, 'deploy', environment, '.env'));
}

loadDeployEnv();

export default defineConfig({
  schema: './database/schema.prisma',
  migrations: {
    path: './database/migrations',
  },
  // Prisma 7: the CLI (generate/migrate/studio) reads its connection string
  // from here — the schema file no longer carries a `url` property.
  datasource: {
    // Same development fallback as `src/config/database.config.ts`.
    // Production must set DATABASE_URL explicitly.
    url: process.env.DATABASE_URL ?? DEV_DATABASE_URL,
  },
  seed: {
    command: 'ts-node --compiler-options {"module":"CommonJS"} database/seeders/index.ts',
  },
});
