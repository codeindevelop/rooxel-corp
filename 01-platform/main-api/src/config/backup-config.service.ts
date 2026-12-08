import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BackupConfig } from './backup.config.js';

interface SafeS3Config {
  bucket: string;
  region: string;
  prefix: string;
  endpoint: string | undefined;
  accessKeyId: string | undefined;
  secretAccessKey: '[REDACTED]';
}

interface SafeEncryptionConfig {
  enabled: boolean;
  algorithm: string;
  key: '[REDACTED]' | undefined;
}

interface SafeNotificationsConfig {
  onSuccess: boolean;
  onFailure: boolean;
  webhookUrl: '[REDACTED]' | undefined;
}

interface SafeBackupConfig {
  enabled: boolean;
  storage: {
    provider: BackupConfig['storage']['provider'];
    local: BackupConfig['storage']['local'];
    s3: SafeS3Config;
  };
  schedule: BackupConfig['schedule'];
  retention: BackupConfig['retention'];
  encryption: SafeEncryptionConfig;
  compression: BackupConfig['compression'];
  timeout: number;
  concurrency: number;
  notifications: SafeNotificationsConfig;
}

@Injectable()
export class BackupConfigService {
  private readonly config: BackupConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = this.configService.get<BackupConfig>('backup')!;
  }

  get enabled(): boolean {
    return this.config.enabled;
  }

  get storage(): BackupConfig['storage'] {
    return this.config.storage;
  }

  get schedule(): BackupConfig['schedule'] {
    return this.config.schedule;
  }

  get retention(): BackupConfig['retention'] {
    return this.config.retention;
  }

  get encryption(): BackupConfig['encryption'] {
    return this.config.encryption;
  }

  get compression(): BackupConfig['compression'] {
    return this.config.compression;
  }

  get timeout(): number {
    return this.config.timeout;
  }

  get concurrency(): number {
    return this.config.concurrency;
  }

  get notifications(): BackupConfig['notifications'] {
    return this.config.notifications;
  }

  /**
   * Checks if backup functionality is fully configured and enabled
   *
   * @returns true if backup is enabled and has required configuration
   */
  isFullyConfigured(): boolean {
    if (!this.config.enabled) {
      return false;
    }

    // Check storage-specific requirements
    switch (this.config.storage.provider) {
      case 's3':
        return !!(
          this.config.storage.s3.bucket &&
          this.config.storage.s3.accessKeyId &&
          this.config.storage.s3.secretAccessKey
        );
      case 'minio':
        return !!(
          this.config.storage.s3.bucket &&
          this.config.storage.s3.endpoint &&
          this.config.storage.s3.accessKeyId &&
          this.config.storage.s3.secretAccessKey
        );
      case 'local':
        return !!this.config.storage.local.path;
      default:
        return false;
    }
  }

  /**
   * Gets a safe configuration object for logging (without secrets)
   */
  getSafeConfig(): SafeBackupConfig {
    return {
      enabled: this.config.enabled,
      storage: {
        provider: this.config.storage.provider,
        local: this.config.storage.local,
        s3: {
          ...this.config.storage.s3,
          secretAccessKey: '[REDACTED]',
        },
      },
      schedule: this.config.schedule,
      retention: this.config.retention,
      encryption: {
        ...this.config.encryption,
        key: this.config.encryption.key ? '[REDACTED]' : undefined,
      },
      compression: this.config.compression,
      timeout: this.config.timeout,
      concurrency: this.config.concurrency,
      notifications: {
        onSuccess: this.config.notifications.onSuccess,
        onFailure: this.config.notifications.onFailure,
        webhookUrl: this.config.notifications.webhookUrl
          ? '[REDACTED]'
          : undefined,
      },
    };
  }

  /**
   * Note: Backup execution is not currently implemented.
   * This service provides configuration infrastructure only.
   * Implementation of backup execution requires:
   * - Database dump utilities (pg_dump)
   * - Storage provider clients
   * - Encryption/compression utilities
   * - Scheduling mechanism (cron or external)
   * - Notification delivery
   */
}
