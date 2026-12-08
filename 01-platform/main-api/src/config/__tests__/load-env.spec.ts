import {
  loadEnvFile,
  validateRequiredEnvVars,
  getSafeEnvSnapshot,
  getAppRoot,
  getDeployDir,
  getEnvFilePath,
} from '../load-env.js';
import { existsSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { resolve } from 'path';

describe('Environment Loading Utility', () => {
  const originalEnv = process.env;
  const testDir = resolve(process.cwd(), 'test-temp-env');

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };

    // Clean up test directory
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
    mkdirSync(testDir, { recursive: true });
  });

  afterAll(() => {
    process.env = originalEnv;
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
  });

  describe('loadEnvFile', () => {
    it('should load variables from .env file', () => {
      const envPath = resolve(testDir, '.env');
      writeFileSync(
        envPath,
        'TEST_VAR=test_value\nANOTHER_VAR=another_value\n',
      );

      const result = loadEnvFile(envPath);

      expect(result.TEST_VAR).toBe('test_value');
      expect(result.ANOTHER_VAR).toBe('another_value');
      expect(process.env.TEST_VAR).toBe('test_value');
    });

    it('should not overwrite existing process.env values', () => {
      process.env.EXISTING_VAR = 'original';
      const envPath = resolve(testDir, '.env');
      writeFileSync(envPath, 'EXISTING_VAR=new_value\n');

      loadEnvFile(envPath);

      expect(process.env.EXISTING_VAR).toBe('original');
    });

    it('should handle quoted values', () => {
      const envPath = resolve(testDir, '.env');
      writeFileSync(
        envPath,
        'QUOTED_DOUBLE="value with spaces"\nQUOTED_SINGLE=\'single quoted\'\n',
      );

      const result = loadEnvFile(envPath);

      expect(result.QUOTED_DOUBLE).toBe('value with spaces');
      expect(result.QUOTED_SINGLE).toBe('single quoted');
    });

    it('should skip comments and empty lines', () => {
      const envPath = resolve(testDir, '.env');
      writeFileSync(
        envPath,
        '# This is a comment\n\nVALID_VAR=value\n  \n# Another comment\n',
      );

      const result = loadEnvFile(envPath);

      expect(result.VALID_VAR).toBe('value');
      expect(Object.keys(result).length).toBe(1);
    });

    it('should return empty object for non-existent file', () => {
      const result = loadEnvFile(resolve(testDir, 'nonexistent.env'));
      expect(result).toEqual({});
    });
  });

  describe('validateRequiredEnvVars', () => {
    it('should return empty array when all vars present', () => {
      process.env.VAR1 = 'value1';
      process.env.VAR2 = 'value2';

      const missing = validateRequiredEnvVars(['VAR1', 'VAR2']);
      expect(missing).toEqual([]);
    });

    it('should return missing variable names', () => {
      process.env.VAR1 = 'value1';

      const missing = validateRequiredEnvVars(['VAR1', 'VAR2', 'VAR3']);
      expect(missing).toEqual(['VAR2', 'VAR3']);
    });

    it('should treat empty string as missing', () => {
      process.env.VAR1 = '';

      const missing = validateRequiredEnvVars(['VAR1']);
      expect(missing).toEqual(['VAR1']);
    });
  });

  describe('getSafeEnvSnapshot', () => {
    it('should redact sensitive values', () => {
      process.env.PASSWORD = 'secret123';
      process.env.API_KEY = 'key123';
      process.env.NORMAL_VAR = 'value';

      const snapshot = getSafeEnvSnapshot([
        'PASSWORD',
        'API_KEY',
        'NORMAL_VAR',
      ]);

      expect(snapshot.PASSWORD).toBe('[REDACTED]');
      expect(snapshot.API_KEY).toBe('[REDACTED]');
      expect(snapshot.NORMAL_VAR).toBe('value');
    });

    it('should show undefined for missing vars', () => {
      const snapshot = getSafeEnvSnapshot(['MISSING_VAR']);
      expect(snapshot.MISSING_VAR).toBe('<undefined>');
    });
  });

  describe('path utilities', () => {
    it('should return app root', () => {
      const root = getAppRoot();
      expect(root).toContain('main-api');
    });

    it('should return deploy directory for development', () => {
      const deployDir = getDeployDir('development');
      expect(deployDir).toContain('deploy/development');
    });

    it('should return deploy directory for production', () => {
      const deployDir = getDeployDir('production');
      expect(deployDir).toContain('deploy/production');
    });

    it('should return env file path', () => {
      const envPath = getEnvFilePath('development');
      expect(envPath).toContain('deploy/development/.env');
    });
  });
});
