import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseConfig } from './database.config.js';

@Injectable()
export class DatabaseConfigService {
  private readonly config: DatabaseConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = this.configService.get<DatabaseConfig>('database')!;
  }

  get url(): string {
    return this.config.url;
  }

  get prismaUrl(): string | undefined {
    return this.config.prismaUrl;
  }

  get maxConnections(): number {
    return this.config.maxConnections;
  }

  get ssl(): boolean {
    return this.config.ssl;
  }

  get schemas(): DatabaseConfig['schemas'] {
    return this.config.schemas;
  }

  get pool(): DatabaseConfig['pool'] {
    return this.config.pool;
  }

  getSchema(schemaName: keyof DatabaseConfig['schemas']): string {
    return this.config.schemas[schemaName];
  }

  isProduction(): boolean {
    return this.configService.get<string>('NODE_ENV') === 'production';
  }

  getConnectionOptions(): Record<string, unknown> {
    return {
      maxConnections: this.config.maxConnections,
      ssl: this.config.ssl,
    };
  }
}
