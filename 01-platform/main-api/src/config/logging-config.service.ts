import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggingConfig } from './logging.config.js';

@Injectable()
export class LoggingConfigService {
  private readonly config: LoggingConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = this.configService.get<LoggingConfig>('logging')!;
  }

  get channel(): string {
    return this.config.channel;
  }

  get stack(): string[] {
    return this.config.stack;
  }

  get level(): LoggingConfig['level'] {
    return this.config.level;
  }

  get consolePretty(): boolean {
    return this.config.consolePretty;
  }

  get httpRequests(): boolean {
    return this.config.httpRequests;
  }

  get suppressContexts(): string[] {
    return this.config.suppressContexts;
  }

  get deprecationsChannel(): string | null {
    return this.config.deprecationsChannel;
  }

  get deprecationsTrace(): boolean {
    return this.config.deprecationsTrace;
  }

  get singlePath(): string {
    return this.config.singlePath;
  }

  get dailyPath(): string {
    return this.config.dailyPath;
  }

  get dailyDays(): number {
    return this.config.dailyDays;
  }

  get redisConnection(): string {
    return this.config.redisConnection;
  }

  get redisKey(): string {
    return this.config.redisKey;
  }

  get redisTtlSeconds(): number {
    return this.config.redisTtlSeconds;
  }
}
