import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CacheConfig } from './cache.config.js';

@Injectable()
export class CacheConfigService {
  private readonly config: CacheConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = this.configService.get<CacheConfig>('cache')!;
  }

  get enabled(): boolean {
    return this.config.store !== 'none';
  }

  get store(): string {
    return this.config.store;
  }

  get prefix(): string {
    return this.config.prefix;
  }

  get serializableClasses(): boolean {
    return this.config.serializableClasses;
  }

  get filePath(): string {
    return this.config.filePath;
  }

  isFileStore(): boolean {
    return this.config.store === 'file';
  }

  isRedisStore(): boolean {
    return this.config.store === 'redis';
  }
}
