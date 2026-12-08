/**
 * Database URL Utility
 *
 * Provides safe handling of database connection URLs including:
 * - Building URLs from validated configuration
 * - Parsing supported database URLs
 * - URL encoding
 * - Preventing credentials from appearing in logs
 */

export interface ParsedDatabaseUrl {
  protocol: string;
  username: string | null;
  password: string | null;
  host: string;
  port: number | null;
  database: string;
  searchParams: URLSearchParams;
  pathname: string;
}

/**
 * Safely parses a database URL without exposing credentials in logs
 */
export function parseDatabaseUrl(url: string): ParsedDatabaseUrl | null {
  try {
    const parsed = new URL(url);

    return {
      protocol: parsed.protocol,
      username: parsed.username || null,
      password: parsed.password || null,
      host: parsed.hostname,
      port: parsed.port ? parseInt(parsed.port, 10) : null,
      database: parsed.pathname.slice(1) || '',
      searchParams: parsed.searchParams,
      pathname: parsed.pathname,
    };
  } catch {
    return null;
  }
}

/**
 * Builds a database URL from configuration components
 *
 * @param options - Database connection options
 * @returns Formatted database URL
 */
export interface BuildDatabaseUrlOptions {
  protocol?: string;
  username?: string;
  password?: string;
  host: string;
  port?: number;
  database: string;
  searchParams?: Record<string, string>;
}

export function buildDatabaseUrl(options: BuildDatabaseUrlOptions): string {
  const {
    protocol = 'postgresql',
    username,
    password,
    host,
    port,
    database,
    searchParams = {},
  } = options;

  const url = new URL(`${protocol}://${host}`);

  if (username) {
    url.username = encodeURIComponent(username);
  }
  if (password) {
    url.password = encodeURIComponent(password);
  }
  if (port) {
    url.port = port.toString();
  }
  if (database) {
    url.pathname = `/${database}`;
  }

  for (const [key, value] of Object.entries(searchParams)) {
    url.searchParams.set(key, value);
  }

  return url.toString();
}

/**
 * Redacts sensitive information from a database URL for logging
 *
 * @param url - Database URL to redact
 * @returns URL with password redacted
 */
export function redactDatabaseUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.password) {
      parsed.password = '[REDACTED]';
    }
    return parsed.toString();
  } catch {
    return '[INVALID_URL]';
  }
}

/**
 * Validates that a database URL has the required components
 *
 * @param url - Database URL to validate
 * @returns True if URL appears valid
 */
export function validateDatabaseUrl(url: string): boolean {
  const parsed = parseDatabaseUrl(url);
  if (!parsed) {
    return false;
  }

  return !!(parsed.protocol && parsed.host && parsed.database);
}

/**
 * Extracts the database name from a URL
 *
 * @param url - Database URL
 * @returns Database name or null if invalid
 */
export function extractDatabaseName(url: string): string | null {
  const parsed = parseDatabaseUrl(url);
  return parsed?.database ?? null;
}

/**
 * Creates a connection URL for Prisma with the specified schema
 *
 * @param baseUrl - Base database URL
 * @param schema - Schema name
 * @returns URL with schema parameter
 */
export function createPrismaUrlWithSchema(
  baseUrl: string,
  schema: string,
): string {
  const parsed = parseDatabaseUrl(baseUrl);
  if (!parsed) {
    return baseUrl;
  }

  const url = new URL(baseUrl);
  url.searchParams.set('schema', schema);
  return url.toString();
}

/**
 * Creates a connection URL for direct pg pool usage
 *
 * @param baseUrl - Base database URL
 * @returns URL suitable for pg pool
 */
export function createPgPoolUrl(baseUrl: string): string {
  // pg pool doesn't need the schema parameter in the URL
  // It will be set via SET search_path after connection
  const parsed = parseDatabaseUrl(baseUrl);
  if (!parsed) {
    return baseUrl;
  }

  const url = new URL(baseUrl);
  url.searchParams.delete('schema');
  return url.toString();
}
