import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DatabaseConfigService } from '../database-config.service.js';

describe('DatabaseConfigService', () => {
  let service: DatabaseConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DatabaseConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, unknown> = {
                database: {
                  url: 'postgresql://user:pass@localhost:5432/db',
                  prismaUrl:
                    'postgresql://user:pass@localhost:5432/db?pgbouncer=true',
                  maxConnections: 50,
                  ssl: true,
                  schemas: {
                    protocol: 'protocol',
                    account: 'account',
                    session: 'session',
                    admin: 'admin',
                    worker: 'worker',
                    security: 'security',
                  },
                  pool: {
                    min: 2,
                    max: 50,
                    idleTimeoutMs: 30000,
                    connectionTimeoutMs: 10000,
                  },
                },
                NODE_ENV: 'development',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<DatabaseConfigService>(DatabaseConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return database URL', () => {
    expect(service.url).toBe('postgresql://user:pass@localhost:5432/db');
  });

  it('should return prisma URL', () => {
    expect(service.prismaUrl).toBe(
      'postgresql://user:pass@localhost:5432/db?pgbouncer=true',
    );
  });

  it('should return max connections', () => {
    expect(service.maxConnections).toBe(50);
  });

  it('should return SSL setting', () => {
    expect(service.ssl).toBe(true);
  });

  it('should return schemas', () => {
    const schemas = service.schemas;
    expect(schemas.protocol).toBe('protocol');
    expect(schemas.account).toBe('account');
    expect(schemas.session).toBe('session');
    expect(schemas.admin).toBe('admin');
    expect(schemas.worker).toBe('worker');
    expect(schemas.security).toBe('security');
  });

  it('should return pool configuration', () => {
    const pool = service.pool;
    expect(pool.min).toBe(2);
    expect(pool.max).toBe(50);
    expect(pool.idleTimeoutMs).toBe(30000);
    expect(pool.connectionTimeoutMs).toBe(10000);
  });

  it('should get specific schema', () => {
    expect(service.getSchema('account')).toBe('account');
    expect(service.getSchema('session')).toBe('session');
  });

  it('should detect production environment', () => {
    expect(service.isProduction()).toBe(false);
  });

  it('should return connection options', () => {
    const options = service.getConnectionOptions();
    expect(options.maxConnections).toBe(50);
    expect(options.ssl).toBe(true);
  });
});
