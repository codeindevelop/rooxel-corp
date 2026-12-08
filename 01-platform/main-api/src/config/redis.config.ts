import { registerAs } from '@nestjs/config';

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

export default registerAs('redis', (): RedisConfig => {
  return {
    client: process.env.REDIS_CLIENT ?? 'ioredis',
    cluster: process.env.REDIS_CLUSTER ?? 'redis',
    enabled: process.env.REDIS_ENABLED !== 'false',
    prefix: process.env.REDIS_PREFIX ?? 'rooxel-main-api-database-',
    persistent: process.env.REDIS_PERSISTENT === 'true',
    url: process.env.REDIS_URL || undefined,
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB ?? '0', 10),
    cacheDb: parseInt(process.env.REDIS_CACHE_DB ?? '1', 10),
    maxRetries: parseInt(process.env.REDIS_MAX_RETRIES ?? '3', 10),
    cacheConnection: process.env.REDIS_CACHE_CONNECTION ?? 'cache',
    cacheLockConnection: process.env.REDIS_CACHE_LOCK_CONNECTION ?? 'default',
  };
});
