/**
 * Centralized Configuration Aggregation
 *
 * This file provides a strongly typed, centralized configuration aggregation layer.
 * It imports all individual configuration modules and exports them as a single
 * configuration object compatible with NestJS ConfigModule.
 *
 * All application configuration should flow through this canonical configuration architecture.
 */

import appConfig from './app.config.js';
import databaseConfig from './database.config.js';
import redisConfig from './redis.config.js';
import cacheConfig from './cache.config.js';
import sessionConfig from './session.config.js';
import kafkaConfig from './kafka.config.js';
import minioConfig from './minio.config.js';
import mailhogConfig from './mailhog.config.js';
import emailConfig from './email.config.js';
import loggingConfig from './logging.config.js';
import metricsConfig from './metrics.config.js';
import backupConfig from './backup.config.js';
import swaggerConfig from './swagger.config.js';

export interface AppConfig {
  name: string;
  version: string;
  env: string;
  debug: boolean;
  port: number;
  host: string;
  apiPrefix: string;
  corsOrigin: string;
  timezone: string;
  locale: string;
  fallbackLocale: string;
  fakerLocale: string;
  maintenanceDriver: string;
  maintenanceStore: string;
  urls: {
    api: string;
    health: string;
    docs: string;
    oidcDiscovery: string;
    jwks: string;
  };
}

export interface DatabaseConfig {
  url: string;
  prismaUrl: string | undefined;
  maxConnections: number;
  ssl: boolean;
  schemas: {
    protocol: string;
    account: string;
    session: string;
    admin: string;
    worker: string;
    security: string;
  };
  pool: {
    min: number;
    max: number;
    idleTimeoutMs: number;
    connectionTimeoutMs: number;
  };
}

export interface RedisConfig {
  client: string;
  cluster: string;
  enabled: boolean;
  prefix: string;
  persistent: boolean;
  url: string | undefined;
  host: string;
  port: number;
  username: string | undefined;
  password: string | undefined;
  db: number;
  cacheDb: number;
  maxRetries: number;
  cacheConnection: string;
  cacheLockConnection: string;
}

export interface CacheConfig {
  store: string;
  prefix: string;
  serializableClasses: boolean;
  filePath: string;
}

export interface SessionConfig {
  secret: string;
  expiresIn: string;
  refreshInterval: string;
  maxConcurrentSessions: number;
  cookie: {
    secure: boolean;
    httpOnly: boolean;
    sameSite: 'strict' | 'lax' | 'none';
    domain: string | undefined;
    path: string;
    maxAge: number;
  };
  redis: {
    keyPrefix: string;
    ttl: number;
  };
  rememberMe: {
    expiresIn: string;
    maxAge: number;
  };
}

export interface KafkaConfig {
  enabled: boolean;
  brokers: string[];
  clientId: string;
  groupId: string;
  ssl: boolean;
  sasl:
    | {
        enabled: boolean;
        mechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512';
        username: string;
        password: string;
      }
    | undefined;
  retry: {
    initialRetryTime: number;
    retries: number;
    maxRetryTime: number;
  };
  producer: {
    allowAutoCreateTopics: boolean;
    transactionTimeout: number;
    maxInFlightRequests: number;
    idempotent: boolean;
  };
  consumer: {
    sessionTimeout: number;
    heartbeatInterval: number;
    maxBytes: number;
    maxWaitTime: number;
  };
  topics: {
    identityEvents: string;
    accountEvents: string;
    sessionEvents: string;
    authenticationEvents: string;
    securityEvents: string;
    adminEvents: string;
    messagingRequests: string;
  };
}

export interface MinioConfig {
  enabled: boolean;
  endpoint: string;
  port: number;
  useSSL: boolean;
  accessKey: string;
  secretKey: string;
  region: string;
  buckets: {
    blog: string;
    training: string;
    auth: string;
    public: string;
    backup: string;
    system: string;
    support: string;
  };
  pathStyle: boolean;
  publicUrl: string | undefined;
  presignedUrlExpiry: number;
}

export interface MailhogConfig {
  enabled: boolean;
  host: string;
  smtpPort: number;
  httpPort: number;
  username: string | undefined;
  password: string | undefined;
}

export interface EmailConfig {
  enabled: boolean;
  mailer: string;
  host: string;
  port: number;
  username: string | undefined;
  password: string | undefined;
  encryption: string | undefined;
  fromAddress: string;
  fromName: string;
}

export interface LoggingConfig {
  channel: string;
  stack: string[];
  level: 'fatal' | 'error' | 'warn' | 'log' | 'info' | 'debug' | 'verbose';
  consolePretty: boolean;
  httpRequests: boolean;
  suppressContexts: string[];
  deprecationsChannel: string | null;
  deprecationsTrace: boolean;
  singlePath: string;
  dailyPath: string;
  dailyDays: number;
  redisConnection: string;
  redisKey: string;
  redisTtlSeconds: number;
}

export interface MetricsConfig {
  enabled: boolean;
  path: string;
  interval: number;
  defaultLabels: Record<string, string>;
  defaultBuckets: number[];
  includeDefaultMetrics: boolean;
  includeHttpMetrics: boolean;
  includeSystemMetrics: boolean;
  prefix: string;
}

export interface BackupConfig {
  enabled: boolean;
  storage: {
    provider: 'local' | 's3' | 'minio' | 'gcs' | 'azure';
    local: {
      path: string;
    };
    s3: {
      bucket: string;
      region: string;
      prefix: string;
      endpoint: string | undefined;
      accessKeyId: string | undefined;
      secretAccessKey: string | undefined;
    };
  };
  schedule: {
    enabled: boolean;
    cron: string;
    timezone: string;
  };
  retention: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
  };
  encryption: {
    enabled: boolean;
    algorithm: string;
    key: string | undefined;
  };
  compression: {
    enabled: boolean;
    algorithm: 'gzip' | 'brotli' | 'lz4';
    level: number;
  };
  timeout: number;
  concurrency: number;
  notifications: {
    onSuccess: boolean;
    onFailure: boolean;
    webhookUrl: string | undefined;
  };
}

export interface SwaggerConfig {
  enabled: boolean;
  title: string;
  description: string;
  version: string;
  path: string;
  jsonPath: string;
  yamlPath: string;
  tags: Array<{
    name: string;
    description: string;
    externalDocs?: {
      description: string;
      url: string;
    };
  }>;
  bearerAuth: {
    type: 'http';
    scheme: 'bearer';
    bearerFormat: 'JWT';
    name: string;
    in: 'header';
  };
  oauth2: {
    type: 'oauth2';
    flows: {
      authorizationCode: {
        authorizationUrl: string;
        tokenUrl: string;
        scopes: Record<string, string>;
      };
    };
  };
  servers: Array<{
    url: string;
    description: string;
  }>;
  externalDocs:
    | {
        description: string;
        url: string;
      }
    | undefined;
}

/**
 * Complete application configuration interface
 */
export interface Configuration {
  app: AppConfig;
  database: DatabaseConfig;
  redis: RedisConfig;
  cache: CacheConfig;
  session: SessionConfig;
  kafka: KafkaConfig;
  minio: MinioConfig;
  mailhog: MailhogConfig;
  email: EmailConfig;
  logging: LoggingConfig;
  metrics: MetricsConfig;
  backup: BackupConfig;
  swagger: SwaggerConfig;

  // Legacy flat configuration for backward compatibility
  authentication: {
    jwt: {
      secret: string;
      expiresIn: string;
      refreshSecret: string;
      refreshExpiresIn: string;
      issuer: string;
      audience: string;
    };
    pkce: {
      enabled: boolean;
      codeChallengeMethod: string;
    };
    oidc: {
      issuerUrl: string;
    };
  };
  admin: {
    secret: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
  worker: {
    maxRetryAttempts: number;
    retryDelayMs: number;
  };
  observe: {
    appKey: string | undefined;
    appSecret: string | undefined;
    serviceId: string;
  };
  security: {
    bcryptRounds: number;
    tokenLength: number;
    mfa: {
      issuer: string;
      window: number;
    };
  };
}

/**
 * Configuration factory function for NestJS ConfigModule
 *
 * Aggregates all configuration modules into a single configuration object.
 * This is the single source of truth for application configuration.
 */
export default (): Configuration => {
  const app = appConfig();
  const database = databaseConfig();
  const redis = redisConfig();
  const cache = cacheConfig();
  const session = sessionConfig();
  const kafka = kafkaConfig();
  const minio = minioConfig();
  const mailhog = mailhogConfig();
  const email = emailConfig();
  const logging = loggingConfig();
  const metrics = metricsConfig();
  const backup = backupConfig();
  const swagger = swaggerConfig();

  // Build legacy flat configuration for backward compatibility
  const authentication = {
    jwt: {
      secret:
        process.env.JWT_SECRET ??
        'dev_jwt_secret_change_in_production_min_32_chars',
      expiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
      refreshSecret:
        process.env.JWT_REFRESH_SECRET ??
        'dev_jwt_refresh_secret_change_in_production_min_32_chars',
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
      issuer: process.env.JWT_ISSUER ?? 'rooxel-identity',
      audience: process.env.JWT_AUDIENCE ?? 'rooxel-platform',
    },
    pkce: {
      enabled: process.env.PKCE_ENABLED !== 'false',
      codeChallengeMethod: process.env.PKCE_CODE_CHALLENGE_METHOD ?? 'S256',
    },
    oidc: {
      issuerUrl: process.env.OIDC_ISSUER_URL ?? app.urls.oidcDiscovery,
    },
  };

  const admin = {
    secret:
      process.env.ADMIN_SECRET ??
      'dev_admin_secret_change_in_production_min_32_chars',
  };

  const rateLimit = {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
  };

  const worker = {
    maxRetryAttempts: parseInt(process.env.MAX_RETRY_ATTEMPTS ?? '3', 10),
    retryDelayMs: parseInt(process.env.RETRY_DELAY_MS ?? '5000', 10),
  };

  const observe = {
    appKey: process.env.OBSERVE_APP_KEY,
    appSecret: process.env.OBSERVE_APP_SECRET,
    serviceId: 'rooxel-main-api',
  };

  const security = {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10),
    tokenLength: parseInt(process.env.TOKEN_LENGTH ?? '32', 10),
    mfa: {
      issuer: process.env.MFA_ISSUER ?? 'Rooxel',
      window: parseInt(process.env.MFA_WINDOW ?? '1', 10),
    },
  };

  return {
    app,
    database,
    redis,
    cache,
    session,
    kafka,
    minio,
    mailhog,
    email,
    logging,
    metrics,
    backup,
    swagger,
    // Legacy flat configuration
    authentication,
    admin,
    rateLimit,
    worker,
    observe,
    security,
  };
};

/**
 * Type-safe configuration keys for use with ConfigService.get()
 */
export const CONFIG_KEYS = {
  APP: 'app',
  DATABASE: 'database',
  REDIS: 'redis',
  CACHE: 'cache',
  SESSION: 'session',
  KAFKA: 'kafka',
  MINIO: 'minio',
  MAILHOG: 'mailhog',
  EMAIL: 'email',
  LOGGING: 'logging',
  METRICS: 'metrics',
  BACKUP: 'backup',
  SWAGGER: 'swagger',
  // Legacy
  AUTHENTICATION: 'authentication',
  ADMIN: 'admin',
  RATE_LIMIT: 'rateLimit',
  WORKER: 'worker',
  OBSERVE: 'observe',
  SECURITY: 'security',
} as const;

export type ConfigKey = (typeof CONFIG_KEYS)[keyof typeof CONFIG_KEYS];
