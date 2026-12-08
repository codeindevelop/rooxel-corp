import configuration from '../configuration.js';

describe('Configuration Aggregation', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('app configuration', () => {
    it('should return default app configuration', () => {
      const config = configuration();
      expect(config.app).toBeDefined();
      expect(config.app.name).toBe('rooxel-main-api');
      expect(config.app.port).toBe(5001);
      expect(config.app.host).toBe('0.0.0.0');
      expect(config.app.apiPrefix).toBe('api');
      expect(config.app.timezone).toBe('Asia/Tehran');
      expect(config.app.locale).toBe('en');
    });

    it('should use environment variables when provided', () => {
      process.env.PORT = '8080';
      process.env.HOST = '127.0.0.1';
      process.env.APP_VERSION = '2.0.0';
      process.env.APP_TIMEZONE = 'UTC';
      process.env.APP_LOCALE = 'fa';

      const config = configuration();
      expect(config.app.port).toBe(8080);
      expect(config.app.host).toBe('127.0.0.1');
      expect(config.app.version).toBe('2.0.0');
      expect(config.app.timezone).toBe('UTC');
      expect(config.app.locale).toBe('fa');
    });

    it('should construct URLs correctly', () => {
      process.env.APP_URL = 'https://api.example.com';

      const config = configuration();
      expect(config.app.urls.api).toBe('https://api.example.com/api');
      expect(config.app.urls.health).toBe(
        'https://api.example.com/api/v1/health',
      );
      expect(config.app.urls.docs).toBe('https://api.example.com/api/docs');
    });

    it('should use APP_BASE_URL as fallback for APP_URL', () => {
      process.env.APP_BASE_URL = 'https://api.example.com';

      const config = configuration();
      expect(config.app.urls.api).toBe('https://api.example.com/api');
      expect(config.app.urls.health).toBe(
        'https://api.example.com/api/v1/health',
      );
      expect(config.app.urls.docs).toBe('https://api.example.com/api/docs');
    });
  });

  describe('database configuration', () => {
    it('should return default database configuration', () => {
      const config = configuration();
      expect(config.database).toBeDefined();
      expect(config.database.url).toContain('postgresql://');
      expect(config.database.maxConnections).toBe(100);
      expect(config.database.ssl).toBe(false);
      expect(config.database.schemas).toBeDefined();
    });

    it('should use environment variables', () => {
      process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/test';
      process.env.DATABASE_MAX_CONNECTIONS = '50';
      process.env.DATABASE_SSL = 'true';

      const config = configuration();
      expect(config.database.url).toBe(
        'postgresql://user:pass@localhost:5432/test',
      );
      expect(config.database.maxConnections).toBe(50);
      expect(config.database.ssl).toBe(true);
    });
  });

  describe('redis configuration', () => {
    it('should return default redis configuration', () => {
      const config = configuration();
      expect(config.redis).toBeDefined();
      expect(config.redis.enabled).toBe(true);
      expect(config.redis.host).toBe('localhost');
      expect(config.redis.port).toBe(6379);
      expect(config.redis.prefix).toBe('rooxel-main-api-database-');
    });

    it('should respect REDIS_ENABLED=false', () => {
      process.env.REDIS_ENABLED = 'false';
      const config = configuration();
      expect(config.redis.enabled).toBe(false);
    });

    it('should use REDIS_URL when provided', () => {
      process.env.REDIS_URL = 'redis://localhost:6379/1';
      const config = configuration();
      expect(config.redis.url).toBe('redis://localhost:6379/1');
    });

    it('should use cacheDb configuration', () => {
      const config = configuration();
      expect(config.redis.cacheDb).toBe(1);
    });

    it('should use maxRetries configuration', () => {
      const config = configuration();
      expect(config.redis.maxRetries).toBe(3);
    });
  });

  describe('cache configuration', () => {
    it('should return default cache configuration', () => {
      const config = configuration();
      expect(config.cache).toBeDefined();
      expect(config.cache.store).toBe('file');
      expect(config.cache.prefix).toBe('rooxel-main-api-cache-');
      expect(config.cache.serializableClasses).toBe(false);
      expect(config.cache.filePath).toBe('storage/framework/cache/data');
    });

    it('should respect CACHE_STORE=redis', () => {
      process.env.CACHE_STORE = 'redis';
      const config = configuration();
      expect(config.cache.store).toBe('redis');
    });

    it('should respect CACHE_PREFIX', () => {
      process.env.CACHE_PREFIX = 'custom-cache-';
      const config = configuration();
      expect(config.cache.prefix).toBe('custom-cache-');
    });
  });

  describe('kafka configuration', () => {
    it('should return default kafka configuration', () => {
      const config = configuration();
      expect(config.kafka).toBeDefined();
      expect(config.kafka.enabled).toBe(false); // Disabled by default now
      expect(config.kafka.brokers).toEqual(['localhost:9092']);
      expect(config.kafka.clientId).toBe('rooxel-main-api');
    });

    it('should parse comma-separated brokers', () => {
      process.env.KAFKA_BROKERS = 'broker1:9092,broker2:9092';
      const config = configuration();
      expect(config.kafka.brokers).toEqual(['broker1:9092', 'broker2:9092']);
    });

    it('should respect KAFKA_ENABLED=false', () => {
      process.env.KAFKA_ENABLED = 'false';
      const config = configuration();
      expect(config.kafka.enabled).toBe(false);
    });
  });

  describe('minio configuration', () => {
    it('should return disabled by default', () => {
      const config = configuration();
      expect(config.minio.enabled).toBe(false);
    });

    it('should enable when MINIO_ENABLED=true', () => {
      process.env.MINIO_ENABLED = 'true';
      const config = configuration();
      expect(config.minio.enabled).toBe(true);
    });

    it('should return default bucket configuration when enabled', () => {
      process.env.MINIO_ENABLED = 'true';
      const config = configuration();
      expect(config.minio.buckets).toBeDefined();
      expect(config.minio.buckets.blog).toBe('blog-bucket');
      expect(config.minio.buckets.training).toBe('training-bucket');
      expect(config.minio.buckets.auth).toBe('auth-bucket');
      expect(config.minio.buckets.public).toBe('public-bucket');
      expect(config.minio.buckets.backup).toBe('backup-bucket');
      expect(config.minio.buckets.system).toBe('system-bucket');
      expect(config.minio.buckets.support).toBe('support-bucket');
    });
  });

  describe('mailhog configuration', () => {
    it('should return disabled by default', () => {
      const config = configuration();
      expect(config.mailhog.enabled).toBe(false);
    });

    it('should enable when MAILHOG_ENABLED=true', () => {
      process.env.MAILHOG_ENABLED = 'true';
      const config = configuration();
      expect(config.mailhog.enabled).toBe(true);
    });

    it('should return default mailhog configuration when enabled', () => {
      process.env.MAILHOG_ENABLED = 'true';
      const config = configuration();
      expect(config.mailhog.host).toBe('127.0.0.1');
      expect(config.mailhog.smtpPort).toBe(1025);
      expect(config.mailhog.httpPort).toBe(8025);
    });
  });

  describe('email configuration', () => {
    it('should return default email configuration', () => {
      const config = configuration();
      expect(config.email).toBeDefined();
      expect(config.email.enabled).toBe(true);
      expect(config.email.mailer).toBe('smtp');
      expect(config.email.host).toBe('127.0.0.1');
      expect(config.email.port).toBe(1025);
      expect(config.email.fromAddress).toBe('no-reply@rooxel.com');
      expect(config.email.fromName).toBe('Rooxel');
    });

    it('should treat "null" string as undefined for username/password/encryption', () => {
      process.env.MAIL_USERNAME = 'null';
      process.env.MAIL_PASSWORD = 'null';
      process.env.MAIL_ENCRYPTION = 'null';

      const config = configuration();
      expect(config.email.username).toBeUndefined();
      expect(config.email.password).toBeUndefined();
      expect(config.email.encryption).toBeUndefined();
    });

    it('should use MAIL_FROM_ADDRESS and MAIL_FROM_NAME', () => {
      process.env.MAIL_FROM_ADDRESS = 'test@example.com';
      process.env.MAIL_FROM_NAME = 'Test App';

      const config = configuration();
      expect(config.email.fromAddress).toBe('test@example.com');
      expect(config.email.fromName).toBe('Test App');
    });
  });

  describe('session configuration', () => {
    it('should return default session configuration', () => {
      const config = configuration();
      expect(config.session).toBeDefined();
      expect(config.session.maxConcurrentSessions).toBe(10);
      expect(config.session.cookie.secure).toBe(false); // development
      expect(config.session.cookie.httpOnly).toBe(true);
    });

    it('should use secure cookies in production', () => {
      process.env.NODE_ENV = 'production';
      const config = configuration();
      expect(config.session.cookie.secure).toBe(true);
      expect(config.session.cookie.sameSite).toBe('none');
    });
  });

  describe('logging configuration', () => {
    it('should return default logging configuration', () => {
      const config = configuration();
      expect(config.logging).toBeDefined();
      expect(config.logging.level).toBe('log'); // Updated default
      expect(config.logging.httpRequests).toBe(true);
      expect(config.logging.consolePretty).toBe(true);
    });

    it('should use log level from env', () => {
      process.env.LOG_LEVEL = 'debug';
      const config = configuration();
      expect(config.logging.level).toBe('debug');
    });

    it('should parse LOG_STACK', () => {
      process.env.LOG_STACK = 'single,stderr,file';
      const config = configuration();
      expect(config.logging.stack).toEqual(['single', 'stderr', 'file']);
    });

    it('should parse LOG_SUPPRESS_CONTEXTS', () => {
      process.env.LOG_SUPPRESS_CONTEXTS = 'Context1,Context2';
      const config = configuration();
      expect(config.logging.suppressContexts).toContain('Context1');
      expect(config.logging.suppressContexts).toContain('Context2');
    });
  });

  describe('metrics configuration', () => {
    it('should return disabled by default', () => {
      const config = configuration();
      expect(config.metrics.enabled).toBe(false);
    });

    it('should enable when METRICS_ENABLED=true', () => {
      process.env.METRICS_ENABLED = 'true';
      const config = configuration();
      expect(config.metrics.enabled).toBe(true);
    });
  });

  describe('backup configuration', () => {
    it('should return disabled by default', () => {
      const config = configuration();
      expect(config.backup.enabled).toBe(false);
    });

    it('should enable when BACKUP_ENABLED=true', () => {
      process.env.BACKUP_ENABLED = 'true';
      const config = configuration();
      expect(config.backup.enabled).toBe(true);
    });
  });

  describe('swagger configuration', () => {
    it('should return enabled by default', () => {
      const config = configuration();
      expect(config.swagger.enabled).toBe(true);
      expect(config.swagger.title).toBe('Rooxel Main API');
    });

    it('should disable when SWAGGER_ENABLED=false', () => {
      process.env.SWAGGER_ENABLED = 'false';
      const config = configuration();
      expect(config.swagger.enabled).toBe(false);
    });
  });

  describe('legacy flat configuration', () => {
    it('should include authentication config', () => {
      const config = configuration();
      expect(config.authentication).toBeDefined();
      expect(config.authentication.jwt).toBeDefined();
      expect(config.authentication.pkce).toBeDefined();
      expect(config.authentication.oidc).toBeDefined();
    });

    it('should include admin config', () => {
      const config = configuration();
      expect(config.admin).toBeDefined();
      expect(config.admin.secret).toBeDefined();
    });

    it('should include rateLimit config', () => {
      const config = configuration();
      expect(config.rateLimit).toBeDefined();
      expect(config.rateLimit.windowMs).toBe(900000);
      expect(config.rateLimit.max).toBe(100);
    });

    it('should include security config', () => {
      const config = configuration();
      expect(config.security).toBeDefined();
      expect(config.security.bcryptRounds).toBe(12);
      expect(config.security.mfa).toBeDefined();
    });
  });
});
