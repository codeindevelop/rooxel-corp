import { z } from 'zod';

/**
 * Typed, validated client-side environment.
 *
 * Every value the browser bundle reads is declared here exactly once and
 * validated at startup, so a missing or malformed variable fails fast with a
 * readable message instead of producing a broken request URL at runtime.
 *
 * RULES
 *  - Only `VITE_*` variables are reachable from the browser; anything else is
 *    stripped by Vite at build time.
 *  - No secrets belong here: this object is compiled into the public bundle.
 *    OAuth client secrets live exclusively on ROOXEL Main API.
 *  - Application code must import `env` from `@config/env` and must never read
 *    `import.meta.env` directly.
 *
 * @see docs/environment-configuration.md
 */

const booleanish = (defaultValue: boolean) =>
  z
    .string()
    .optional()
    .transform((value) => {
      if (value === undefined || value === '') return defaultValue;
      return value === 'true' || value === '1';
    });

const envSchema = z.object({
  /** Public base URL every API request is prefixed with. */
  VITE_API_BASE_URL: z
    .string()
    .trim()
    .min(1, 'VITE_API_BASE_URL must not be empty')
    .default('/api'),

  /** Application display name used in document titles and toasts. */
  VITE_APP_NAME: z.string().trim().min(1).default('ROOXEL Identity Panel'),

  /** Runtime flavour: development bundles may surface extra diagnostics. */
  VITE_APP_ENV: z.enum(['development', 'production']).default('development'),

  /** Toggle the TanStack Query devtools overlay. */
  VITE_QUERY_DEVTOOLS: booleanish(false),
});

export type ClientEnv = z.infer<typeof envSchema>;

/**
 * Normalised raw environment as Vite exposes it.
 *
 * `import.meta.env` is indexable, so it is re-shaped into a plain object before
 * validation to keep the schema strict about unknown keys.
 */
const rawEnv: Record<string, unknown> = {
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_APP_ENV: import.meta.env.VITE_APP_ENV,
  VITE_QUERY_DEVTOOLS: import.meta.env.VITE_QUERY_DEVTOOLS,
};

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(
    `Invalid client environment configuration:\n${details}\n\n` +
      'Copy .env.example to .env and fix the variables listed above.'
  );
}

export const env: ClientEnv = parsed.data;

/** Convenience helpers so call sites never touch raw strings. */
export const apiBaseUrl = env.VITE_API_BASE_URL;
export const appName = env.VITE_APP_NAME;
