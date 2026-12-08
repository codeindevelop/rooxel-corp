import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisConfig } from './redis.config.js';

@Injectable()
export class RedisConfigService {
  private readonly config: RedisConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = this.configService.get<RedisConfig>('redis')!;
  }

  get client(): string {
    return this.config.client;
  }

  get cluster(): string {
    return this.config.cluster;
  }

  get enabled(): boolean {
    return this.config.enabled;
  }

  get prefix(): string {
    return this.config.prefix;
  }

  get persistent(): boolean {
    return this.config.persistent;
  }

  get url(): string | undefined {
    return this.config.url;
  }

  get host(): string {
    return this.config.host;
  }

  get port(): number {
    return this.config.port;
  }

  get username(): string | undefined {
    return this.config.username;
  }

  get password(): string | undefined {
    return this.config.password;
  }

  get db(): number {
    return this.config.db;
  }

  get cacheDb(): number {
    return this.config.cacheDb;
  }

  get maxRetries(): number {
    return this.config.maxRetries;
  }

  get cacheConnection(): string {
    return this.config.cacheConnection;
  }

  get cacheLockConnection(): string {
    return this.config.cacheLockConnection;
  }

  getConnectionOptions(): Record<string, unknown> {
    return {
      host: this.config.host,
      port: this.config.port,
      username: this.config.username,
      password: this.config.password,
      db: this.config.db,
      retryStrategy: (times: number) => {
        if (times > this.config.maxRetries) {
          return null; // Stop retrying
        }
        return Math.min(times * 100, 3000);
      },
      lazyConnect: true,
    };
  }

  getCacheConnectionOptions(): Record<string, unknown> {
    return {
      ...this.getConnectionOptions(),
      db: this.config.cacheDb,
    };
  }
}
