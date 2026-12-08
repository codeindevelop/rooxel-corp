import * as Joi from 'joi';

/**
 * Environment Variable Validation Schema
 *
 * Defines validation rules for all environment variables used by the application.
 * This schema is used by NestJS ConfigModule to validate configuration at startup.
 */

export const validationSchema = Joi.object({
  // Application
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  APP_ENV: Joi.string()
    .valid('development', 'production', 'test', 'staging')
    .default('development'),

  APP_DEBUG: Joi.string().valid('true', 'false').default('false'),

  APP_URL: Joi.string().uri().optional(),
  APP_BASE_URL: Joi.string().uri().optional(),
  APP_TIMEZONE: Joi.string().default('Asia/Tehran'),

  APP_LOCALE: Joi.string().default('en'),
  APP_FALLBACK_LOCALE: Joi.string().default('en'),
  APP_FAKER_LOCALE: Joi.string().default('en_US'),

  PORT: Joi.number().port().default(5001),
  HOST: Joi.string().default('0.0.0.0'),
  APP_NAME: Joi.string().default('rooxel-main-api'),

  APP_MAINTENANCE_DRIVER: Joi.string().default('file'),
  APP_MAINTENANCE_STORE: Joi.string().default('database'),

  CORS_ORIGIN: Joi.string().uri().default('http://localhost:3000'),
  APP_VERSION: Joi.string().default('1.0.0'),

  // Database
  DATABASE_URL: Joi.string().uri().required(),
  DATABASE_PRISMA_URL: Joi.string().uri().allow('').optional(),
  DATABASE_MAX_CONNECTIONS: Joi.number().integer().min(1).max(500).default(100),
  DATABASE_SSL: Joi.string().valid('true', 'false').default('false'),
  DATABASE_POOL_MIN: Joi.number().integer().min(0).max(50).default(2),
  DATABASE_IDLE_TIMEOUT_MS: Joi.number().integer().min(1000).default(30000),
  DATABASE_CONNECTION_TIMEOUT_MS: Joi.number()
    .integer()
    .min(1000)
    .default(10000),

  // Admin / Seeders - Super Admin
  SUPER_ADMIN_EMAIL: Joi.string().email().required(),
  SUPER_ADMIN_PASSWORD: Joi.string().min(8).required(),
  SUPER_ADMIN_MOBILE_NUMBER: Joi.string().allow('').optional(),
  SUPER_ADMIN_FIRST_NAME: Joi.string().default('Super'),
  SUPER_ADMIN_LAST_NAME: Joi.string().default('Admin'),

  // Admin Seeder
  ADMIN_SEED_ENABLED: Joi.string().valid('true', 'false').default('true'),
  ADMIN_EMAIL: Joi.string().email().allow('').optional(),
  ADMIN_PASSWORD: Joi.string().min(8).allow('').optional(),
  ADMIN_MOBILE_NUMBER: Joi.string().allow('').optional(),
  ADMIN_FIRST_NAME: Joi.string().default('Admin'),
  ADMIN_LAST_NAME: Joi.string().default('User'),

  // Test User Seeder
  TEST_USER_SEED_ENABLED: Joi.string().valid('true', 'false').default('true'),
  TEST_USER_EMAIL: Joi.string().email().allow('').optional(),
  TEST_USER_PASSWORD: Joi.string().min(8).allow('').optional(),
  TEST_USER_MOBILE_NUMBER: Joi.string().allow('').optional(),
  TEST_USER_FIRST_NAME: Joi.string().default('Test'),
  TEST_USER_LAST_NAME: Joi.string().default('User'),

  // Redis
  REDIS_CLIENT: Joi.string().default('ioredis'),
  REDIS_CLUSTER: Joi.string().default('redis'),
  REDIS_ENABLED: Joi.string().valid('true', 'false').default('true'),
  REDIS_PREFIX: Joi.string().default('rooxel-main-api-database-'),
  REDIS_PERSISTENT: Joi.string().valid('true', 'false').default('false'),
  REDIS_URL: Joi.string().uri().allow('').optional(),
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_USERNAME: Joi.string().allow('').optional(),
  REDIS_PASSWORD: Joi.string().allow('').default(''),
  REDIS_DB: Joi.number().integer().min(0).max(15).default(0),
  REDIS_CACHE_DB: Joi.number().integer().min(0).max(15).default(1),
  REDIS_MAX_RETRIES: Joi.number().integer().min(1).max(100).default(3),
  REDIS_CACHE_CONNECTION: Joi.string().default('cache'),
  REDIS_CACHE_LOCK_CONNECTION: Joi.string().default('default'),

  // Cache
  CACHE_STORE: Joi.string().valid('file', 'redis', 'memory').default('file'),
  CACHE_PREFIX: Joi.string().default('rooxel-main-api-cache-'),
  CACHE_SERIALIZABLE_CLASSES: Joi.string()
    .valid('true', 'false')
    .default('false'),
  CACHE_FILE_PATH: Joi.string().default('storage/framework/cache/data'),

  // Session
  SESSION_SECRET: Joi.string().min(32).required(),
  SESSION_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhd]$/)
    .default('24h'),
  SESSION_REFRESH_INTERVAL: Joi.string()
    .pattern(/^\d+[smhd]$/)
    .default('1h'),
  MAX_CONCURRENT_SESSIONS: Joi.number().integer().min(1).max(100).default(10),
  SESSION_COOKIE_DOMAIN: Joi.string().optional().allow(''),
  SESSION_REDIS_KEY_PREFIX: Joi.string().default('rooxel-main-api-session:'),
  SESSION_REMEMBER_ME_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhd]$/)
    .default('30d'),

  // Kafka
  KAFKA_ENABLED: Joi.string().valid('true', 'false').default('false'),
  KAFKA_BROKERS: Joi.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: Joi.string().default('rooxel-main-api'),
  KAFKA_GROUP_ID: Joi.string().default('rooxel-main-api-group'),
  KAFKA_SSL: Joi.string().valid('true', 'false').default('false'),
  KAFKA_SASL: Joi.string().valid('true', 'false').default('false'),
  KAFKA_SASL_MECHANISM: Joi.string()
    .valid('plain', 'scram-sha-256', 'scram-sha-512')
    .default('plain'),
  KAFKA_SASL_USERNAME: Joi.string().allow('').default(''),
  KAFKA_SASL_PASSWORD: Joi.string().allow('').default(''),
  KAFKA_RETRY_INITIAL_TIME: Joi.number().integer().min(10).default(100),
  KAFKA_RETRY_RETRIES: Joi.number().integer().min(1).max(20).default(8),
  KAFKA_RETRY_MAX_TIME: Joi.number().integer().min(1000).default(30000),
  KAFKA_PRODUCER_AUTO_CREATE_TOPICS: Joi.string()
    .valid('true', 'false')
    .default('false'),
  KAFKA_PRODUCER_TRANSACTION_TIMEOUT: Joi.number()
    .integer()
    .min(1000)
    .default(30000),
  KAFKA_PRODUCER_MAX_IN_FLIGHT: Joi.number()
    .integer()
    .min(1)
    .max(10)
    .default(5),
  KAFKA_PRODUCER_IDEMPOTENT: Joi.string()
    .valid('true', 'false')
    .default('true'),
  KAFKA_CONSUMER_SESSION_TIMEOUT: Joi.number()
    .integer()
    .min(1000)
    .default(30000),
  KAFKA_CONSUMER_HEARTBEAT_INTERVAL: Joi.number()
    .integer()
    .min(100)
    .default(3000),
  KAFKA_CONSUMER_MAX_BYTES: Joi.number().integer().min(1024).default(10485760),
  KAFKA_CONSUMER_MAX_WAIT_TIME: Joi.number().integer().min(10).default(500),
  KAFKA_TOPIC_IDENTITY_EVENTS: Joi.string().default(
    'rooxel.main-api.identity.events',
  ),
  KAFKA_TOPIC_ACCOUNT_EVENTS: Joi.string().default(
    'rooxel.main-api.account.events',
  ),
  KAFKA_TOPIC_SESSION_EVENTS: Joi.string().default(
    'rooxel.main-api.session.events',
  ),
  KAFKA_TOPIC_AUTH_EVENTS: Joi.string().default(
    'rooxel.main-api.authentication.events',
  ),
  KAFKA_TOPIC_SECURITY_EVENTS: Joi.string().default(
    'rooxel.main-api.security.events',
  ),
  KAFKA_TOPIC_ADMIN_EVENTS: Joi.string().default(
    'rooxel.main-api.admin.events',
  ),
  KAFKA_TOPIC_MESSAGING_REQUESTS: Joi.string().default(
    'rooxel.main-api.messaging.requests',
  ),

  // MinIO
  MINIO_ENABLED: Joi.string().valid('true', 'false').default('false'),
  MINIO_ENDPOINT: Joi.string().default('localhost'),
  MINIO_PORT: Joi.number().port().default(9000),
  MINIO_USE_SSL: Joi.string().valid('true', 'false').default('false'),
  MINIO_ACCESS_KEY: Joi.string().allow('').default(''),
  MINIO_SECRET_KEY: Joi.string().allow('').default(''),
  MINIO_REGION: Joi.string().default('us-east-1'),
  MINIO_BUCKET: Joi.string().default('rooxel-main-api'),
  MINIO_PATH_STYLE: Joi.string().valid('true', 'false').default('true'),
  MINIO_PUBLIC_URL: Joi.string().uri().optional().allow(''),
  MINIO_PRESIGNED_URL_EXPIRY: Joi.number().integer().min(60).default(3600),

  // MailHog
  MAILHOG_ENABLED: Joi.string().valid('true', 'false').default('false'),
  MAILHOG_HOST: Joi.string().default('127.0.0.1'),
  MAILHOG_SMTP_PORT: Joi.number().port().default(1025),
  MAILHOG_HTTP_PORT: Joi.number().port().default(8025),
  MAILHOG_USERNAME: Joi.string().allow('').optional(),
  MAILHOG_PASSWORD: Joi.string().allow('').optional(),

  // Email (SMTP)
  MAIL_ENABLED: Joi.string().valid('true', 'false').default('true'),
  MAIL_MAILER: Joi.string()
    .valid('smtp', 'sendmail', 'mailgun', 'ses')
    .default('smtp'),
  MAIL_HOST: Joi.string().default('127.0.0.1'),
  MAIL_PORT: Joi.number().port().default(1025),
  MAIL_USERNAME: Joi.string().allow('', 'null').optional(),
  MAIL_PASSWORD: Joi.string().allow('', 'null').optional(),
  MAIL_ENCRYPTION: Joi.string().allow('', 'null', 'tls', 'ssl').optional(),
  MAIL_FROM_ADDRESS: Joi.string().email().default('no-reply@rooxel.com'),
  MAIL_FROM_NAME: Joi.string().default('Rooxel'),

  // Logging
  LOG_CHANNEL: Joi.string().default('stack'),
  LOG_STACK: Joi.string().default('single,stderr'),
  LOG_LEVEL: Joi.string()
    .valid('fatal', 'error', 'warn', 'log', 'info', 'debug', 'verbose')
    .default('log'),
  LOG_CONSOLE_PRETTY: Joi.string().valid('true', 'false').default('true'),
  LOG_HTTP_REQUESTS: Joi.string().valid('true', 'false').default('true'),
  LOG_SUPPRESS_CONTEXTS: Joi.string().default(''),
  LOG_DEPRECATIONS_CHANNEL: Joi.string().allow('null', '').optional(),
  LOG_DEPRECATIONS_TRACE: Joi.string().valid('true', 'false').default('false'),
  LOG_SINGLE_PATH: Joi.string().default('storage/logs/rooxel-main-api.log'),
  LOG_DAILY_PATH: Joi.string().default('storage/logs/rooxel-main-api.log'),
  LOG_DAILY_DAYS: Joi.number().integer().min(1).default(14),
  LOG_REDIS_CONNECTION: Joi.string().default('default'),
  LOG_REDIS_KEY: Joi.string().default('rooxel-main-api:logs'),
  LOG_REDIS_TTL_SECONDS: Joi.number().integer().min(60).default(604800),

  // Metrics
  METRICS_ENABLED: Joi.string().valid('true', 'false').default('false'),
  METRICS_PATH: Joi.string().default('/metrics'),
  METRICS_INTERVAL: Joi.number().integer().min(1000).default(10000),
  METRICS_EXTRA_LABELS: Joi.string().allow('').default(''),
  METRICS_INCLUDE_DEFAULT: Joi.string().valid('true', 'false').default('true'),
  METRICS_INCLUDE_HTTP: Joi.string().valid('true', 'false').default('true'),
  METRICS_INCLUDE_SYSTEM: Joi.string().valid('true', 'false').default('true'),
  METRICS_PREFIX: Joi.string().default('rooxel_main_api'),

  // Backup
  BACKUP_ENABLED: Joi.string().valid('true', 'false').default('false'),
  BACKUP_STORAGE_PROVIDER: Joi.string()
    .valid('local', 's3', 'minio', 'gcs', 'azure')
    .default('local'),
  BACKUP_LOCAL_PATH: Joi.string().default('/var/backups/rooxel-main-api'),
  BACKUP_S3_BUCKET: Joi.string().allow('').default(''),
  BACKUP_S3_REGION: Joi.string().default('us-east-1'),
  BACKUP_S3_PREFIX: Joi.string().default('rooxel-main-api/'),
  BACKUP_S3_ENDPOINT: Joi.string().uri().optional().allow(''),
  BACKUP_S3_ACCESS_KEY_ID: Joi.string().allow('').default(''),
  BACKUP_S3_SECRET_ACCESS_KEY: Joi.string().allow('').default(''),
  BACKUP_SCHEDULE_ENABLED: Joi.string().valid('true', 'false').default('false'),
  BACKUP_SCHEDULE_CRON: Joi.string().default('0 2 * * *'),
  BACKUP_SCHEDULE_TIMEZONE: Joi.string().default('UTC'),
  BACKUP_RETENTION_DAILY: Joi.number().integer().min(1).default(7),
  BACKUP_RETENTION_WEEKLY: Joi.number().integer().min(1).default(4),
  BACKUP_RETENTION_MONTHLY: Joi.number().integer().min(1).default(6),
  BACKUP_RETENTION_YEARLY: Joi.number().integer().min(1).default(2),
  BACKUP_ENCRYPTION_ENABLED: Joi.string()
    .valid('true', 'false')
    .default('false'),
  BACKUP_ENCRYPTION_ALGORITHM: Joi.string().default('aes-256-gcm'),
  BACKUP_ENCRYPTION_KEY: Joi.string().allow('').default(''),
  BACKUP_COMPRESSION_ENABLED: Joi.string()
    .valid('true', 'false')
    .default('true'),
  BACKUP_COMPRESSION_ALGORITHM: Joi.string()
    .valid('gzip', 'brotli', 'lz4')
    .default('gzip'),
  BACKUP_COMPRESSION_LEVEL: Joi.number().integer().min(1).max(11).default(6),
  BACKUP_TIMEOUT: Joi.number().integer().min(60000).default(3600000),
  BACKUP_CONCURRENCY: Joi.number().integer().min(1).max(10).default(1),
  BACKUP_NOTIFY_SUCCESS: Joi.string().valid('true', 'false').default('false'),
  BACKUP_NOTIFY_FAILURE: Joi.string().valid('true', 'false').default('true'),
  BACKUP_WEBHOOK_URL: Joi.string().uri().optional().allow(''),

  // Swagger
  SWAGGER_ENABLED: Joi.string().valid('true', 'false').default('true'),
  SWAGGER_PATH: Joi.string().default('/api/docs'),
  SWAGGER_JSON_PATH: Joi.string().default('/api/docs-json'),
  SWAGGER_YAML_PATH: Joi.string().default('/api/docs-yaml'),

  // Authentication (legacy flat config)
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhd]$/)
    .default('15m'),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhd]$/)
    .default('7d'),
  JWT_ISSUER: Joi.string().default('rooxel-main-api'),
  JWT_AUDIENCE: Joi.string().default('rooxel-platform'),
  PKCE_ENABLED: Joi.string().valid('true', 'false').default('true'),
  PKCE_CODE_CHALLENGE_METHOD: Joi.string()
    .valid('S256', 'plain')
    .default('S256'),
  OIDC_ISSUER_URL: Joi.string().uri().default('http://localhost:5001'),

  // Admin
  ADMIN_SECRET: Joi.string().min(32).required(),

  // Rate Limit
  RATE_LIMIT_WINDOW_MS: Joi.number().integer().min(1000).default(900000),
  RATE_LIMIT_MAX: Joi.number().integer().min(1).default(100),

  // Worker
  MAX_RETRY_ATTEMPTS: Joi.number().integer().min(1).max(10).default(3),
  RETRY_DELAY_MS: Joi.number().integer().min(100).default(5000),

  // Observe
  OBSERVE_APP_KEY: Joi.string().allow('').default(''),
  OBSERVE_APP_SECRET: Joi.string().allow('').default(''),

  // Security
  BCRYPT_ROUNDS: Joi.number().integer().min(4).max(15).default(12),
  TOKEN_LENGTH: Joi.number().integer().min(16).max(64).default(32),
  MFA_ISSUER: Joi.string().default('Rooxel'),
  MFA_WINDOW: Joi.number().integer().min(0).max(5).default(1),
});
