import { registerAs } from '@nestjs/config';

export interface LoggingConfig {
  channel: string;
  stack: string[];
  level: 'fatal' | 'error' | 'warn' | 'log' | 'info' | 'debug' | 'verbose';
  consolePretty: boolean;
  httpRequests: boolean;
  suppressContexts: string[];
  deprecationsChannel: string | null;
  deprecationsTrace: boolean;
  singlePath: string;
  dailyPath: string;
  dailyDays: number;
  redisConnection: string;
  redisKey: string;
  redisTtlSeconds: number;
}

const DEFAULT_SUPPRESS_CONTEXTS = [
  'InstanceLoader',
  'RoutesResolver',
  'RouterExplorer',
  'NestFactory',
  'LegacyRouteConverter',
];

export default registerAs('logging', (): LoggingConfig => {
  return {
    channel: process.env.LOG_CHANNEL ?? 'stack',
    stack: (process.env.LOG_STACK ?? 'single,stderr')
      .split(',')
      .map((s) => s.trim()),
    level: (process.env.LOG_LEVEL ?? 'log') as LoggingConfig['level'],
    consolePretty: process.env.LOG_CONSOLE_PRETTY !== 'false',
    httpRequests: process.env.LOG_HTTP_REQUESTS !== 'false',
    suppressContexts: [
      ...DEFAULT_SUPPRESS_CONTEXTS,
      ...(process.env.LOG_SUPPRESS_CONTEXTS?.split(',') ?? []).map((s) =>
        s.trim(),
      ),
    ],
    deprecationsChannel:
      process.env.LOG_DEPRECATIONS_CHANNEL === 'null' ||
      !process.env.LOG_DEPRECATIONS_CHANNEL
        ? null
        : process.env.LOG_DEPRECATIONS_CHANNEL,
    deprecationsTrace: process.env.LOG_DEPRECATIONS_TRACE === 'true',
    singlePath:
      process.env.LOG_SINGLE_PATH ?? 'storage/logs/rooxel-main-api.log',
    dailyPath: process.env.LOG_DAILY_PATH ?? 'storage/logs/rooxel-main-api.log',
    dailyDays: parseInt(process.env.LOG_DAILY_DAYS ?? '14', 10),
    redisConnection: process.env.LOG_REDIS_CONNECTION ?? 'default',
    redisKey: process.env.LOG_REDIS_KEY ?? 'rooxel-main-api:logs',
    redisTtlSeconds: parseInt(
      process.env.LOG_REDIS_TTL_SECONDS ?? '604800',
      10,
    ),
  };
});
