import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CacheConfigService } from '../cache-config.service.js';

describe('CacheConfigService', () => {
  let service: CacheConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, unknown> = {
                cache: {
                  store: 'redis',
                  prefix: 'custom-cache',
                  serializableClasses: false,
                  filePath: 'storage/framework/cache/data',
                },
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<CacheConfigService>(CacheConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return enabled status for redis store', () => {
    expect(service.enabled).toBe(true);
  });

  it('should return store type', () => {
    expect(service.store).toBe('redis');
  });

  it('should return prefix', () => {
    expect(service.prefix).toBe('custom-cache');
  });

  it('should return serializableClasses', () => {
    expect(service.serializableClasses).toBe(false);
  });

  it('should return filePath', () => {
    expect(service.filePath).toBe('storage/framework/cache/data');
  });

  it('should detect Redis backend', () => {
    expect(service.isRedisStore()).toBe(true);
  });

  it('should detect file backend when configured', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'cache') {
                return {
                  store: 'file',
                  prefix: 'rooxel-main-api-cache-',
                  serializableClasses: false,
                  filePath: 'storage/framework/cache/data',
                };
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    const fileService = module.get<CacheConfigService>(CacheConfigService);
    expect(fileService.isFileStore()).toBe(true);
    expect(fileService.isRedisStore()).toBe(false);
  });

  it('should return disabled for none store', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'cache') {
                return {
                  store: 'none',
                  prefix: 'rooxel-main-api-cache-',
                  serializableClasses: false,
                  filePath: 'storage/framework/cache/data',
                };
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    const noneService = module.get<CacheConfigService>(CacheConfigService);
    expect(noneService.enabled).toBe(false);
  });
});
