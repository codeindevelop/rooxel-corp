/**
 * PostgreSQL Pool Configuration Utility
 *
 * Provides reusable configuration for direct PostgreSQL pool connections
 * when a direct pg pool is genuinely needed (not via Prisma).
 *
 * This does NOT create connections automatically - it only provides
 * configuration utilities.
 */

import { PoolConfig as PgPoolConfigBase } from 'pg';
import { DatabaseConfig } from './database.config.js';

// Extend pg PoolConfig with our additional properties
export interface PgPoolConfig extends PgPoolConfigBase {
  // Connection pool settings (not in base PoolConfig but supported by pg)
  min?: number;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
  allowExitOnIdle?: boolean;

  // Extended options for Rooxel
  applicationName?: string;
  statementTimeout?: number;
  idleInTransactionSessionTimeout?: number;
}

export interface PgPoolOptions {
  min?: number;
  max?: number;
  idleTimeoutMs?: number;
  connectionTimeoutMs?: number;
  statementTimeoutMs?: number;
  idleInTransactionTimeoutMs?: number;
  applicationName?: string;
  ssl?: boolean | { rejectUnauthorized: boolean };
}

/**
 * Creates a pg pool configuration from database config and options
 *
 * @param databaseConfig - Database configuration
 * @param options - Additional pool options
 * @returns pg PoolConfig object
 */
export function createPgPoolConfig(
  databaseConfig: DatabaseConfig,
  options: PgPoolOptions = {},
): PgPoolConfig {
  const {
    min = databaseConfig.pool.min,
    max = databaseConfig.pool.max,
    idleTimeoutMs = databaseConfig.pool.idleTimeoutMs,
    connectionTimeoutMs = databaseConfig.pool.connectionTimeoutMs,
    statementTimeoutMs = options.statementTimeoutMs ?? 30000,
    idleInTransactionTimeoutMs = options.idleInTransactionTimeoutMs ?? 60000,
    applicationName = options.applicationName ?? 'rooxel-main-api',
    ssl = databaseConfig.ssl,
  } = options;

  return {
    // Connection settings
    min,
    max,
    idleTimeoutMillis: idleTimeoutMs,
    connectionTimeoutMillis: connectionTimeoutMs,

    // Query timeouts
    statementTimeout: statementTimeoutMs,
    idleInTransactionSessionTimeout: idleInTransactionTimeoutMs,

    // Application identification
    applicationName,

    // SSL configuration
    ssl: ssl ? { rejectUnauthorized: false } : false,

    // Default behaviors
    allowExitOnIdle: true,
  };
}

/**
 * Creates a pg pool configuration specifically for the worker/background jobs
 *
 * @param databaseConfig - Database configuration
 * @param workerName - Name of the worker for identification
 * @returns pg PoolConfig object
 */
export function createWorkerPgPoolConfig(
  databaseConfig: DatabaseConfig,
  workerName: string,
): PgPoolConfig {
  return createPgPoolConfig(databaseConfig, {
    min: 1,
    max: 5,
    applicationName: `rooxel-main-api-worker:${workerName}`,
    statementTimeoutMs: 60000,
    idleInTransactionTimeoutMs: 120000,
  });
}

/**
 * Creates a pg pool configuration for migrations
 *
 * @param databaseConfig - Database configuration
 * @returns pg PoolConfig object
 */
export function createMigrationPgPoolConfig(
  databaseConfig: DatabaseConfig,
): PgPoolConfig {
  return createPgPoolConfig(databaseConfig, {
    min: 1,
    max: 1,
    applicationName: 'rooxel-main-api-migration',
    statementTimeoutMs: 300000, // 5 minutes for migrations
    idleInTransactionTimeoutMs: 300000,
  });
}

/**
 * Validates a pg pool configuration
 *
 * @param config - Pool configuration to validate
 * @returns True if configuration appears valid
 */
export function validatePgPoolConfig(config: PgPoolConfig): boolean {
  if (!config.max || config.max < 1) {
    return false;
  }
  if (config.min !== undefined && config.min > config.max) {
    return false;
  }
  if (
    config.connectionTimeoutMillis !== undefined &&
    config.connectionTimeoutMillis < 1000
  ) {
    return false;
  }
  return true;
}

/**
 * Default pool configuration for development
 */
export const developmentPoolDefaults: Partial<PgPoolOptions> = {
  min: 2,
  max: 10,
  idleTimeoutMs: 30000,
  connectionTimeoutMs: 10000,
  statementTimeoutMs: 30000,
  idleInTransactionTimeoutMs: 60000,
  applicationName: 'rooxel-main-api-dev',
};

/**
 * Default pool configuration for production
 */
export const productionPoolDefaults: Partial<PgPoolOptions> = {
  min: 5,
  max: 20,
  idleTimeoutMs: 60000,
  connectionTimeoutMs: 10000,
  statementTimeoutMs: 30000,
  idleInTransactionTimeoutMs: 60000,
  applicationName: 'rooxel-main-api-prod',
};

/**
 * Gets appropriate pool defaults for the current environment
 *
 * @param isProduction - Whether running in production
 * @returns Pool defaults
 */
export function getPoolDefaults(isProduction: boolean): Partial<PgPoolOptions> {
  return isProduction ? productionPoolDefaults : developmentPoolDefaults;
}
