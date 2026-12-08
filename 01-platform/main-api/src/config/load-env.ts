/**
 * Environment Loading Utility
 *
 * Centralized environment file loading for the Rooxel Main API.
 *
 * Responsibilities:
 * - Load the correct environment file based on execution context
 * - Support local development and production environments
 * - Never overwrite already supplied process environment variables
 * - Never log secrets
 * - Handle missing optional environment files safely
 * - Avoid hardcoded absolute paths
 * - Resolve paths relative to the application root
 * - Prevent accidental loading of unrelated repository-level environment files
 */

import { resolve, dirname, parse } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';

/**
 * Determines the application root directory (the directory that contains
 * this project's `package.json`).
 *
 * `import.meta.url` is intentionally not used here: this project compiles
 * with `module: commonjs`, where `import.meta` is not available, so the
 * previous implementation could not be type-checked or executed by Jest.
 * Instead we walk up from the current working directory — npm scripts, the
 * Docker image and `scripts/dev-run.mjs` all start in the project root —
 * to the nearest `package.json`.
 */
export function getAppRoot(): string {
  let dir = process.cwd();
  const { root } = parse(dir);

  while (!existsSync(resolve(dir, 'package.json'))) {
    const parent = dirname(dir);
    if (parent === dir) {
      return root;
    }
    dir = parent;
  }

  return dir;
}

/**
 * Gets the deploy directory for the current environment
 */
export function getDeployDir(environment?: string): string {
  const env = environment ?? process.env.NODE_ENV ?? 'development';
  const appRoot = getAppRoot();

  if (env === 'production') {
    return resolve(appRoot, 'deploy', 'production');
  }

  return resolve(appRoot, 'deploy', 'development');
}

/**
 * Gets the environment file path for the current environment
 */
export function getEnvFilePath(environment?: string): string {
  const deployDir = getDeployDir(environment);
  return resolve(deployDir, '.env');
}

/**
 * Gets the environment example file path for the current environment
 */
export function getEnvExampleFilePath(environment?: string): string {
  const deployDir = getDeployDir(environment);
  return resolve(deployDir, '.env.example');
}

/**
 * Loads environment variables from a file
 * Does not overwrite existing process.env values
 *
 * @param filePath - Path to the .env file
 * @returns Object with loaded variables
 */
export function loadEnvFile(
  filePath: string,
  override = false,
): Record<string, string> {
  const result: Record<string, string> = {};

  if (!existsSync(filePath)) {
    return result;
  }

  try {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();

      // Skip empty lines and comments
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }

      // Parse KEY=VALUE
      const equalIndex = trimmed.indexOf('=');
      if (equalIndex === -1) {
        continue;
      }

      const key = trimmed.slice(0, equalIndex).trim();
      let value = trimmed.slice(equalIndex + 1).trim();

      // Remove surrounding quotes if present
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      // Only set if not already in process.env (unless override is requested)
      if (override || !(key in process.env)) {
        process.env[key] = value;
        result[key] = value;
      }
    }
  } catch {
    // Silently ignore errors in env file loading
    // The application will fail later with validation errors if required vars are missing
  }

  return result;
}

/**
 * Loads the appropriate environment file for the current environment
 *
 * @param options - Loading options
 * @returns Object with loaded variables
 */
export interface LoadEnvOptions {
  environment?: string;
  override?: boolean;
  silent?: boolean;
}

export function loadEnvironment(
  options: LoadEnvOptions = {},
): Record<string, string> {
  const { environment, override = false, silent = false } = options;

  const envFilePath = getEnvFilePath(environment);
  const loaded = loadEnvFile(envFilePath, override);

  if (!silent && Object.keys(loaded).length > 0) {
    console.log(`[config] Loaded environment from: ${envFilePath}`);
    console.log(`[config] Loaded ${Object.keys(loaded).length} variables`);
  }

  return loaded;
}

/**
 * Validates that required environment variables are present
 *
 * @param requiredVars - Array of required variable names
 * @returns Array of missing variable names
 */
export function validateRequiredEnvVars(requiredVars: string[]): string[] {
  const missing: string[] = [];

  for (const varName of requiredVars) {
    if (!(varName in process.env) || !process.env[varName]) {
      missing.push(varName);
    }
  }

  return missing;
}

/**
 * Gets a safe representation of environment variables for logging
 * (redacts sensitive values)
 *
 * @param vars - Variable names to include
 * @returns Object with safe values
 */
export function getSafeEnvSnapshot(vars: string[]): Record<string, string> {
  const sensitivePatterns = [
    /password/i,
    /secret/i,
    /token/i,
    /key/i,
    /auth/i,
    /credential/i,
    /private/i,
  ];

  const result: Record<string, string> = {};

  for (const varName of vars) {
    const value = process.env[varName];
    if (value === undefined) {
      result[varName] = '<undefined>';
      continue;
    }

    const isSensitive = sensitivePatterns.some((pattern) =>
      pattern.test(varName),
    );
    result[varName] = isSensitive ? '[REDACTED]' : value;
  }

  return result;
}

/**
 * Environment loading priority (highest to lowest):
 * 1. Process environment variables (already set)
 * 2. .env.local (local overrides)
 * 3. .env (current environment)
 * 4. .env.example (defaults - never used directly, only as template)
 *
 * This function loads in the correct priority order.
 */
export function loadEnvironmentWithPriority(): void {
  // 1. Process env vars are already in process.env (highest priority)

  // 2. Load .env.local if exists (local overrides)
  const appRoot = getAppRoot();
  const localEnvPath = resolve(appRoot, '.env.local');
  if (existsSync(localEnvPath)) {
    loadEnvFile(localEnvPath);
  }

  // 3. Load environment-specific .env
  const envFilePath = getEnvFilePath();
  loadEnvFile(envFilePath);
}

/**
 * Creates a .env file from .env.example if it doesn't exist
 *
 * @param environment - Target environment
 * @returns true if created, false if already exists or example missing
 */
export function createEnvFromExample(environment?: string): boolean {
  const envPath = getEnvFilePath(environment);
  const examplePath = getEnvExampleFilePath(environment);

  if (existsSync(envPath)) {
    return false;
  }

  if (!existsSync(examplePath)) {
    return false;
  }

  try {
    const content = readFileSync(examplePath, 'utf-8');
    // Write to .env - user must fill in actual values
    writeFileSync(envPath, content);
    return true;
  } catch {
    return false;
  }
}
