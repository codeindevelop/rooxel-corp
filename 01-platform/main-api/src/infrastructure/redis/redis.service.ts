import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: RedisClientType;
  private readonly configService: ConfigService;
  private readonly enabled: boolean;

  constructor(configService: ConfigService) {
    this.configService = configService;
    this.enabled = configService.get<boolean>('redis.enabled') ?? true;

    if (!this.enabled) {
      this.logger.warn('Redis is disabled via configuration');
      // Create a dummy client that will fail gracefully
      this.client = createClient({
        socket: {
          host: 'localhost',
          port: 6379,
        },
      });
      return;
    }

    const redisConfig = configService.get('redis')!;

    this.client = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
        reconnectStrategy: (retries) => {
          if (retries > redisConfig.maxRetries) {
            this.logger.error('Redis max reconnection attempts reached');
            return new Error('Max reconnection attempts reached');
          }
          const delay = Math.min(retries * 200, 3000);
          this.logger.warn(
            `Redis reconnecting in ${delay}ms (attempt ${retries})`,
          );
          return delay;
        },
      },
      username: redisConfig.username,
      password: redisConfig.password,
      database: redisConfig.db,
      scripts: {
        // Add any Lua scripts here if needed
      },
    });

    this.client.on('error', (err) => {
      this.logger.error(`Redis client error: ${err.message}`);
    });

    this.client.on('connect', () => {
      this.logger.log('Redis client connected');
    });

    this.client.on('reconnecting', () => {
      this.logger.warn('Redis client reconnecting...');
    });

    this.client.on('ready', () => {
      this.logger.log('Redis client ready');
    });
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) {
      this.logger.warn('Redis disabled - skipping connection');
      return;
    }
    if (!this.client.isOpen) {
      await this.client.connect();
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client.isOpen) {
      await this.client.quit();
      this.logger.log('Redis client disconnected');
    }
  }

  getClient(): RedisClientType {
    return this.client;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.enabled) {
      return;
    }
    const prefixedKey = this.getPrefixedKey(key);
    if (ttlSeconds) {
      await this.client.setEx(prefixedKey, ttlSeconds, value);
    } else {
      await this.client.set(prefixedKey, value);
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.enabled) {
      return null;
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.get(prefixedKey);
  }

  async del(key: string): Promise<void> {
    if (!this.enabled) {
      return;
    }
    const prefixedKey = this.getPrefixedKey(key);
    await this.client.del(prefixedKey);
  }

  async exists(key: string): Promise<boolean> {
    if (!this.enabled) {
      return false;
    }
    const prefixedKey = this.getPrefixedKey(key);
    const count = await this.client.exists(prefixedKey);
    return count > 0;
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    if (!this.enabled) {
      return;
    }
    const prefixedKey = this.getPrefixedKey(key);
    await this.client.expire(prefixedKey, ttlSeconds);
  }

  async ttl(key: string): Promise<number> {
    if (!this.enabled) {
      return -1;
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.ttl(prefixedKey);
  }

  async incr(key: string): Promise<number> {
    if (!this.enabled) {
      return 0;
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.incr(prefixedKey);
  }

  async decr(key: string): Promise<number> {
    if (!this.enabled) {
      return 0;
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.decr(prefixedKey);
  }

  async hset(key: string, field: string, value: string): Promise<number> {
    if (!this.enabled) {
      return 0;
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.hSet(prefixedKey, field, value);
  }

  async hget(key: string, field: string): Promise<string | undefined> {
    if (!this.enabled) {
      return undefined;
    }
    const prefixedKey = this.getPrefixedKey(key);
    const value = await this.client.hGet(prefixedKey, field);
    return value ?? undefined;
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    if (!this.enabled) {
      return {};
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.hGetAll(prefixedKey);
  }

  async hdel(key: string, fields: string | string[]): Promise<number> {
    if (!this.enabled) {
      return 0;
    }
    const prefixedKey = this.getPrefixedKey(key);
    return this.client.hDel(prefixedKey, fields);
  }

  async keys(pattern: string): Promise<string[]> {
    if (!this.enabled) {
      return [];
    }
    const prefixedPattern = this.getPrefixedKey(pattern);
    return this.client.keys(prefixedPattern);
  }

  async scan(
    cursor: string | number,
    pattern: string,
    count: number = 100,
  ): Promise<{ cursor: string; keys: string[] }> {
    if (!this.enabled) {
      return { cursor: '0', keys: [] };
    }
    const prefixedPattern = this.getPrefixedKey(pattern);
    const result = await this.client.scan(cursor.toString(), {
      MATCH: prefixedPattern,
      COUNT: count,
    });
    return {
      cursor: String(result.cursor),
      keys: result.keys,
    };
  }

  private getPrefixedKey(key: string): string {
    const redisConfig = this.configService.get('redis')!;
    const prefix = redisConfig.keyPrefix ?? 'rooxel:identity:';
    return `${prefix}${key}`;
  }

  getNamespaces(): Record<string, string> {
    const redisConfig = this.configService.get('redis')!;
    const prefix = redisConfig.keyPrefix ?? 'rooxel:identity:';
    const namespaces = redisConfig.namespaces ?? {
      cache: 'cache',
      session: 'session',
      rateLimit: 'rate-limit',
    };

    const result: Record<string, string> = {};
    for (const [name, ns] of Object.entries(namespaces)) {
      result[name] = `${prefix}${String(ns)}:`;
    }
    return result;
  }
}
