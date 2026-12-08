import { Injectable } from '@nestjs/common';
import {
  HealthIndicator,
  HealthIndicatorResult,
  HealthCheckError,
} from '@nestjs/terminus';
import { RedisService } from '../../infrastructure/redis/redis.service.js';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  private readonly redis: RedisService;

  constructor(redis: RedisService) {
    super();
    this.redis = redis;
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      if (!this.redis.isEnabled()) {
        return this.getStatus(key, true, { disabled: true });
      }

      const client = this.redis.getClient();
      if (!client.isOpen) {
        await client.connect();
      }
      await client.ping();
      return this.getStatus(key, true);
    } catch (error) {
      throw new HealthCheckError(
        'Redis health check failed',
        this.getStatus(key, false, { error: String(error) }),
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    const client = this.redis.getClient();
    if (client.isOpen) {
      await client.quit();
    }
  }
}
