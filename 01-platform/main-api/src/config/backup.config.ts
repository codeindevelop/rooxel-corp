import { registerAs } from '@nestjs/config';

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

export default registerAs('backup', (): BackupConfig => {
  const enabled = process.env.BACKUP_ENABLED === 'true';

  return {
    enabled,
    storage: {
      provider:
        (process.env
          .BACKUP_STORAGE_PROVIDER as BackupConfig['storage']['provider']) ??
        'local',
      local: {
        path: process.env.BACKUP_LOCAL_PATH ?? '/var/backups/rooxel-main-api',
      },
      s3: {
        bucket: process.env.BACKUP_S3_BUCKET ?? '',
        region: process.env.BACKUP_S3_REGION ?? 'us-east-1',
        prefix: process.env.BACKUP_S3_PREFIX ?? 'rooxel-main-api/',
        endpoint: process.env.BACKUP_S3_ENDPOINT ?? undefined,
        accessKeyId: process.env.BACKUP_S3_ACCESS_KEY_ID ?? undefined,
        secretAccessKey: process.env.BACKUP_S3_SECRET_ACCESS_KEY ?? undefined,
      },
    },
    schedule: {
      enabled: process.env.BACKUP_SCHEDULE_ENABLED === 'true',
      cron: process.env.BACKUP_SCHEDULE_CRON ?? '0 2 * * *', // Daily at 2 AM
      timezone: process.env.BACKUP_SCHEDULE_TIMEZONE ?? 'UTC',
    },
    retention: {
      daily: parseInt(process.env.BACKUP_RETENTION_DAILY ?? '7', 10),
      weekly: parseInt(process.env.BACKUP_RETENTION_WEEKLY ?? '4', 10),
      monthly: parseInt(process.env.BACKUP_RETENTION_MONTHLY ?? '6', 10),
      yearly: parseInt(process.env.BACKUP_RETENTION_YEARLY ?? '2', 10),
    },
    encryption: {
      enabled: process.env.BACKUP_ENCRYPTION_ENABLED === 'true',
      algorithm: process.env.BACKUP_ENCRYPTION_ALGORITHM ?? 'aes-256-gcm',
      key: process.env.BACKUP_ENCRYPTION_KEY ?? undefined,
    },
    compression: {
      enabled: process.env.BACKUP_COMPRESSION_ENABLED !== 'false',
      algorithm:
        (process.env.BACKUP_COMPRESSION_ALGORITHM as
          'gzip' | 'brotli' | 'lz4') ?? 'gzip',
      level: parseInt(process.env.BACKUP_COMPRESSION_LEVEL ?? '6', 10),
    },
    timeout: parseInt(process.env.BACKUP_TIMEOUT ?? '3600000', 10), // 1 hour
    concurrency: parseInt(process.env.BACKUP_CONCURRENCY ?? '1', 10),
    notifications: {
      onSuccess: process.env.BACKUP_NOTIFY_SUCCESS === 'true',
      onFailure: process.env.BACKUP_NOTIFY_FAILURE !== 'false',
      webhookUrl: process.env.BACKUP_WEBHOOK_URL ?? undefined,
    },
  };
});
