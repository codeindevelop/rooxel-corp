import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './configuration.js';
import { validationSchema } from './validation.schema.js';
import { DatabaseConfigService } from './database-config.service.js';
import { CacheConfigService } from './cache-config.service.js';
import { BackupConfigService } from './backup-config.service.js';
import { EmailConfigService } from './email-config.service.js';
import { LoggingConfigService } from './logging-config.service.js';
import { RedisConfigService } from './redis-config.service.js';

/**
 * Global Configuration Module
 *
 * Registers the centralized configuration and exports configuration services
 * for use throughout the application.
 */
@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: false,
      },
      envFilePath: ['.env.local', '.env'],
    }),
  ],
  providers: [
    DatabaseConfigService,
    CacheConfigService,
    BackupConfigService,
    EmailConfigService,
    LoggingConfigService,
    RedisConfigService,
  ],
  exports: [
    ConfigModule,
    DatabaseConfigService,
    CacheConfigService,
    BackupConfigService,
    EmailConfigService,
    LoggingConfigService,
    RedisConfigService,
  ],
})
export class ConfigurationModule {}
