import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BackupConfigService } from '../backup-config.service.js';

describe('BackupConfigService', () => {
  let service: BackupConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BackupConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, unknown> = {
                backup: {
                  enabled: true,
                  storage: {
                    provider: 's3',
                    local: { path: '/backups' },
                    s3: {
                      bucket: 'my-backup-bucket',
                      region: 'us-west-2',
                      prefix: 'backups/',
                      endpoint: undefined,
                      accessKeyId: 'AKIATEST',
                      secretAccessKey: 'secret123',
                    },
                  },
                  schedule: {
                    enabled: true,
                    cron: '0 3 * * *',
                    timezone: 'UTC',
                  },
                  retention: {
                    daily: 7,
                    weekly: 4,
                    monthly: 6,
                    yearly: 2,
                  },
                  encryption: {
                    enabled: true,
                    algorithm: 'aes-256-gcm',
                    key: 'encryption-key-123',
                  },
                  compression: {
                    enabled: true,
                    algorithm: 'gzip',
                    level: 6,
                  },
                  timeout: 3600000,
                  concurrency: 1,
                  notifications: {
                    onSuccess: false,
                    onFailure: true,
                    webhookUrl: 'https://webhook.example.com/backup',
                  },
                },
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<BackupConfigService>(BackupConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return enabled status', () => {
    expect(service.enabled).toBe(true);
  });

  it('should return storage configuration', () => {
    const storage = service.storage;
    expect(storage.provider).toBe('s3');
    expect(storage.s3.bucket).toBe('my-backup-bucket');
    expect(storage.s3.region).toBe('us-west-2');
  });

  it('should return schedule configuration', () => {
    const schedule = service.schedule;
    expect(schedule.enabled).toBe(true);
    expect(schedule.cron).toBe('0 3 * * *');
    expect(schedule.timezone).toBe('UTC');
  });

  it('should return retention configuration', () => {
    const retention = service.retention;
    expect(retention.daily).toBe(7);
    expect(retention.weekly).toBe(4);
    expect(retention.monthly).toBe(6);
    expect(retention.yearly).toBe(2);
  });

  it('should return encryption configuration', () => {
    const encryption = service.encryption;
    expect(encryption.enabled).toBe(true);
    expect(encryption.algorithm).toBe('aes-256-gcm');
    expect(encryption.key).toBe('encryption-key-123');
  });

  it('should return compression configuration', () => {
    const compression = service.compression;
    expect(compression.enabled).toBe(true);
    expect(compression.algorithm).toBe('gzip');
    expect(compression.level).toBe(6);
  });

  it('should return timeout and concurrency', () => {
    expect(service.timeout).toBe(3600000);
    expect(service.concurrency).toBe(1);
  });

  it('should return notifications configuration', () => {
    const notifications = service.notifications;
    expect(notifications.onSuccess).toBe(false);
    expect(notifications.onFailure).toBe(true);
    expect(notifications.webhookUrl).toBe('https://webhook.example.com/backup');
  });

  it('should return true for isFullyConfigured with valid S3 config', () => {
    expect(service.isFullyConfigured()).toBe(true);
  });

  it('should return false for isFullyConfigured when disabled', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BackupConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'backup') {
                return {
                  enabled: false,
                  storage: {
                    provider: 'local',
                    local: { path: '/backups' },
                    s3: {},
                  },
                  schedule: { enabled: false, cron: '', timezone: 'UTC' },
                  retention: { daily: 7, weekly: 4, monthly: 6, yearly: 2 },
                  encryption: { enabled: false, algorithm: '', key: undefined },
                  compression: { enabled: true, algorithm: 'gzip', level: 6 },
                  timeout: 3600000,
                  concurrency: 1,
                  notifications: {
                    onSuccess: false,
                    onFailure: true,
                    webhookUrl: undefined,
                  },
                };
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    const disabledService =
      module.get<BackupConfigService>(BackupConfigService);
    expect(disabledService.isFullyConfigured()).toBe(false);
  });

  it('should return false for isFullyConfigured when S3 missing credentials', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BackupConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'backup') {
                return {
                  enabled: true,
                  storage: {
                    provider: 's3',
                    local: { path: '/backups' },
                    s3: {
                      bucket: '',
                      region: 'us-east-1',
                      prefix: '',
                      accessKeyId: '',
                      secretAccessKey: '',
                    },
                  },
                  schedule: {
                    enabled: true,
                    cron: '0 2 * * *',
                    timezone: 'UTC',
                  },
                  retention: { daily: 7, weekly: 4, monthly: 6, yearly: 2 },
                  encryption: {
                    enabled: false,
                    algorithm: 'aes-256-gcm',
                    key: undefined,
                  },
                  compression: { enabled: true, algorithm: 'gzip', level: 6 },
                  timeout: 3600000,
                  concurrency: 1,
                  notifications: {
                    onSuccess: false,
                    onFailure: true,
                    webhookUrl: undefined,
                  },
                };
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    const incompleteService =
      module.get<BackupConfigService>(BackupConfigService);
    expect(incompleteService.isFullyConfigured()).toBe(false);
  });

  it('should return safe config without secrets', () => {
    const safeConfig = service.getSafeConfig();

    expect(safeConfig.enabled).toBe(true);
    expect(safeConfig.storage.provider).toBe('s3');
    expect(safeConfig.storage.s3.secretAccessKey).toBe('[REDACTED]');
    expect(safeConfig.encryption.key).toBe('[REDACTED]');
    expect(safeConfig.notifications.webhookUrl).toBe('[REDACTED]');
  });
});
