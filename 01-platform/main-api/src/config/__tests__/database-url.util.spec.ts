import {
  parseDatabaseUrl,
  buildDatabaseUrl,
  redactDatabaseUrl,
  validateDatabaseUrl,
  extractDatabaseName,
  createPrismaUrlWithSchema,
  createPgPoolUrl,
} from '../database-url.util.js';

describe('Database URL Utility', () => {
  const testUrl =
    'postgresql://user:secret@localhost:5432/mydb?schema=public&sslmode=require';

  describe('parseDatabaseUrl', () => {
    it('should parse a valid PostgreSQL URL', () => {
      const result = parseDatabaseUrl(testUrl);

      expect(result).not.toBeNull();
      expect(result!.protocol).toBe('postgresql:');
      expect(result!.username).toBe('user');
      expect(result!.password).toBe('secret');
      expect(result!.host).toBe('localhost');
      expect(result!.port).toBe(5432);
      expect(result!.database).toBe('mydb');
      expect(result!.searchParams.get('schema')).toBe('public');
      expect(result!.searchParams.get('sslmode')).toBe('require');
    });

    it('should handle URL without credentials', () => {
      const url = 'postgresql://localhost:5432/mydb';
      const result = parseDatabaseUrl(url);

      expect(result).not.toBeNull();
      expect(result!.username).toBeNull();
      expect(result!.password).toBeNull();
    });

    it('should handle URL without port', () => {
      const url = 'postgresql://user:pass@localhost/mydb';
      const result = parseDatabaseUrl(url);

      expect(result).not.toBeNull();
      expect(result!.port).toBeNull();
    });

    it('should return null for invalid URL', () => {
      const result = parseDatabaseUrl('not-a-valid-url');
      expect(result).toBeNull();
    });
  });

  describe('buildDatabaseUrl', () => {
    it('should build a URL from components', () => {
      const url = buildDatabaseUrl({
        protocol: 'postgresql',
        username: 'user',
        password: 'pass',
        host: 'localhost',
        port: 5432,
        database: 'mydb',
        searchParams: { schema: 'public' },
      });

      expect(url).toBe(
        'postgresql://user:pass@localhost:5432/mydb?schema=public',
      );
    });

    it('should handle special characters in password', () => {
      const url = buildDatabaseUrl({
        host: 'localhost',
        database: 'mydb',
        password: 'p@ss:w#rd',
      });

      expect(url).toContain('p%40ss%3Aw%23rd');
    });

    it('should work without optional parameters', () => {
      const url = buildDatabaseUrl({
        host: 'localhost',
        database: 'mydb',
      });

      expect(url).toBe('postgresql://localhost/mydb');
    });
  });

  describe('redactDatabaseUrl', () => {
    it('should redact password in URL', () => {
      const redacted = redactDatabaseUrl(testUrl);
      // URL class encodes the brackets, so [REDACTED] becomes %5BREDACTED%5D
      expect(redacted).toContain('%5BREDACTED%5D');
      expect(redacted).not.toContain('secret');
    });

    it('should handle URL without password', () => {
      const url = 'postgresql://user@localhost/mydb';
      const redacted = redactDatabaseUrl(url);
      expect(redacted).toBe(url);
    });

    it('should return placeholder for invalid URL', () => {
      const redacted = redactDatabaseUrl('invalid-url');
      expect(redacted).toBe('[INVALID_URL]');
    });
  });

  describe('validateDatabaseUrl', () => {
    it('should return true for valid URL', () => {
      expect(validateDatabaseUrl(testUrl)).toBe(true);
    });

    it('should return false for invalid URL', () => {
      expect(validateDatabaseUrl('invalid')).toBe(false);
    });

    it('should return false for URL missing host', () => {
      expect(validateDatabaseUrl('postgresql:///mydb')).toBe(false);
    });

    it('should return false for URL missing database', () => {
      expect(validateDatabaseUrl('postgresql://localhost')).toBe(false);
    });
  });

  describe('extractDatabaseName', () => {
    it('should extract database name', () => {
      expect(extractDatabaseName(testUrl)).toBe('mydb');
    });

    it('should return null for invalid URL', () => {
      expect(extractDatabaseName('invalid')).toBeNull();
    });
  });

  describe('createPrismaUrlWithSchema', () => {
    it('should add schema parameter', () => {
      const url = createPrismaUrlWithSchema(testUrl, 'tenant1');
      expect(url).toContain('schema=tenant1');
    });

    it('should replace existing schema parameter', () => {
      const url = createPrismaUrlWithSchema(testUrl, 'newschema');
      expect(url).toContain('schema=newschema');
      expect(url).not.toContain('schema=public');
    });
  });

  describe('createPgPoolUrl', () => {
    it('should remove schema parameter', () => {
      const url = createPgPoolUrl(testUrl);
      expect(url).not.toContain('schema=');
      expect(url).toContain('sslmode=require');
    });
  });
});
