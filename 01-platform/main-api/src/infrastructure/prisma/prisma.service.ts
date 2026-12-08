import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { DatabaseConfigService } from '../../config/database-config.service.js';

type LogLevel = Prisma.LogLevel;
type LogDefinition = Prisma.LogDefinition;

/**
 * PrismaClient generic that keeps `$on('query' | 'error' | ...)` typed.
 * Without an explicit `log` option type, the generated client narrows the
 * event names to `never`.
 */
type LoggedClientOptions = {
  log: (LogLevel | LogDefinition)[];
  adapter: NonNullable<Prisma.PrismaClientOptions['adapter']>;
};

function buildLogOptions(
  isProduction: boolean,
): { level: LogLevel; emit: 'event' }[] {
  const levels: LogLevel[] = isProduction
    ? ['error', 'warn']
    : ['query', 'info', 'warn', 'error'];
  return levels.map((level) => ({ level, emit: 'event' as const }));
}

@Injectable()
export class PrismaService
  extends PrismaClient<LoggedClientOptions>
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly databaseConfig: DatabaseConfigService;

  constructor(databaseConfig: DatabaseConfigService) {
    // Prisma 7 requires a driver adapter; connection URLs come from
    // DatabaseConfigService, never from the schema file.
    super({
      adapter: new PrismaPg({ connectionString: databaseConfig.url }),
      log: buildLogOptions(databaseConfig.isProduction()),
    });
    this.databaseConfig = databaseConfig;

    this.$on('error', (e) => {
      this.logger.error(`Prisma error: ${e.message}`);
    });

    if (!databaseConfig.isProduction()) {
      this.$on('query', (e) => {
        this.logger.debug(`Query: ${e.query} | Duration: ${e.duration}ms`);
      });
    }
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Prisma connected to database');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Prisma disconnected from database');
  }

  async cleanDatabase(): Promise<void> {
    if (this.databaseConfig.isProduction()) {
      throw new Error('cleanDatabase is not allowed in production');
    }

    const models = Reflect.ownKeys(this).filter(
      (key) =>
        typeof key === 'string' && !key.startsWith('_') && !key.startsWith('$'),
    ) as string[];

    for (const model of models) {
      if (
        typeof this[model] === 'object' &&
        this[model] !== null &&
        'deleteMany' in this[model]
      ) {
        await (
          this[model] as { deleteMany: () => Promise<unknown> }
        ).deleteMany();
      }
    }
  }
}

// Create a factory provider for PrismaService that properly injects the URL
export const PrismaServiceFactory = {
  provide: PrismaService,
  inject: [DatabaseConfigService],
  useFactory: (databaseConfig: DatabaseConfigService) => {
    const client = new PrismaClient<LoggedClientOptions>({
      adapter: new PrismaPg({ connectionString: databaseConfig.url }),
      log: buildLogOptions(databaseConfig.isProduction()),
    });

    client.$on('error', (e) => {
      console.error(`Prisma error: ${e.message}`);
    });

    if (!databaseConfig.isProduction()) {
      client.$on('query', (e) => {
        console.debug(`Query: ${e.query} | Duration: ${e.duration}ms`);
      });
    }

    return client;
  },
};
