import {
  createPgPoolConfig,
  createWorkerPgPoolConfig,
  createMigrationPgPoolConfig,
  validatePgPoolConfig,
  getPoolDefaults,
  developmentPoolDefaults,
  productionPoolDefaults,
} from '../pg-pool.util.js';

describe('PostgreSQL Pool Utility', () => {
  const mockDatabaseConfig = {
    url: 'postgresql://user:pass@localhost:5432/db',
    maxConnections: 100,
    ssl: false,
    pool: {
      min: 2,
      max: 100,
      idleTimeoutMs: 30000,
      connectionTimeoutMs: 10000,
    },
  };

  describe('createPgPoolConfig', () => {
    it('should create config from database config', () => {
      const config = createPgPoolConfig(mockDatabaseConfig);

      expect(config.min).toBe(2);
      expect(config.max).toBe(100);
      expect(config.idleTimeoutMillis).toBe(30000);
      expect(config.connectionTimeoutMillis).toBe(10000);
      expect(config.statementTimeout).toBe(30000);
      expect(config.idleInTransactionSessionTimeout).toBe(60000);
      expect(config.applicationName).toBe('rooxel-main-api');
      expect(config.ssl).toBe(false);
      expect(config.allowExitOnIdle).toBe(true);
    });

    it('should allow overriding options', () => {
      const config = createPgPoolConfig(mockDatabaseConfig, {
        min: 5,
        max: 20,
        applicationName: 'custom-app',
        statementTimeoutMs: 60000,
      });

      expect(config.min).toBe(5);
      expect(config.max).toBe(20);
      expect(config.applicationName).toBe('custom-app');
      expect(config.statementTimeout).toBe(60000);
    });

    it('should enable SSL when database config has SSL', () => {
      const config = createPgPoolConfig({ ...mockDatabaseConfig, ssl: true });
      expect(config.ssl).toEqual({ rejectUnauthorized: false });
    });
  });

  describe('createWorkerPgPoolConfig', () => {
    it('should create worker-specific config', () => {
      const config = createWorkerPgPoolConfig(mockDatabaseConfig, 'my-worker');

      expect(config.min).toBe(1);
      expect(config.max).toBe(5);
      expect(config.applicationName).toBe('rooxel-main-api-worker:my-worker');
      expect(config.statementTimeout).toBe(60000);
      expect(config.idleInTransactionSessionTimeout).toBe(120000);
    });
  });

  describe('createMigrationPgPoolConfig', () => {
    it('should create migration-specific config', () => {
      const config = createMigrationPgPoolConfig(mockDatabaseConfig);

      expect(config.min).toBe(1);
      expect(config.max).toBe(1);
      expect(config.applicationName).toBe('rooxel-main-api-migration');
      expect(config.statementTimeout).toBe(300000);
      expect(config.idleInTransactionSessionTimeout).toBe(300000);
    });
  });

  describe('validatePgPoolConfig', () => {
    it('should return true for valid config', () => {
      const config = createPgPoolConfig(mockDatabaseConfig);
      expect(validatePgPoolConfig(config)).toBe(true);
    });

    it('should return false for max < 1', () => {
      const config = { ...createPgPoolConfig(mockDatabaseConfig), max: 0 };
      expect(validatePgPoolConfig(config)).toBe(false);
    });

    it('should return false for min > max', () => {
      const config = {
        ...createPgPoolConfig(mockDatabaseConfig),
        min: 10,
        max: 5,
      };
      expect(validatePgPoolConfig(config)).toBe(false);
    });

    it('should return false for connectionTimeoutMillis < 1000', () => {
      const config = {
        ...createPgPoolConfig(mockDatabaseConfig),
        connectionTimeoutMillis: 500,
      };
      expect(validatePgPoolConfig(config)).toBe(false);
    });
  });

  describe('getPoolDefaults', () => {
    it('should return development defaults for non-production', () => {
      const defaults = getPoolDefaults(false);
      expect(defaults).toEqual(developmentPoolDefaults);
    });

    it('should return production defaults for production', () => {
      const defaults = getPoolDefaults(true);
      expect(defaults).toEqual(productionPoolDefaults);
    });
  });

  describe('defaults', () => {
    it('should have correct development defaults', () => {
      expect(developmentPoolDefaults.min).toBe(2);
      expect(developmentPoolDefaults.max).toBe(10);
      expect(developmentPoolDefaults.applicationName).toBe(
        'rooxel-main-api-dev',
      );
    });

    it('should have correct production defaults', () => {
      expect(productionPoolDefaults.min).toBe(5);
      expect(productionPoolDefaults.max).toBe(20);
      expect(productionPoolDefaults.applicationName).toBe(
        'rooxel-main-api-prod',
      );
    });
  });
});
