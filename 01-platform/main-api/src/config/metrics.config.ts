import { registerAs } from '@nestjs/config';

export interface MetricsConfig {
  enabled: boolean;
  path: string;
  interval: number;
  defaultLabels: Record<string, string>;
  defaultBuckets: number[];
  includeDefaultMetrics: boolean;
  includeHttpMetrics: boolean;
  includeSystemMetrics: boolean;
  prefix: string;
}

export default registerAs('metrics', (): MetricsConfig => {
  const enabled = process.env.METRICS_ENABLED === 'true';

  const extraLabels = process.env.METRICS_EXTRA_LABELS ?? '';
  const parsedExtraLabels: Record<string, string> = {};

  if (extraLabels) {
    for (const pair of extraLabels.split(',')) {
      const [key, value] = pair.split('=');
      if (key && value) {
        parsedExtraLabels[key.trim()] = value.trim();
      }
    }
  }

  return {
    enabled,
    path: process.env.METRICS_PATH ?? '/metrics',
    interval: parseInt(process.env.METRICS_INTERVAL ?? '10000', 10),
    defaultLabels: {
      service: 'rooxel-main-api',
      environment: process.env.NODE_ENV ?? 'development',
      version: process.env.APP_VERSION ?? '1.0.0',
      ...parsedExtraLabels,
    },
    defaultBuckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    includeDefaultMetrics: process.env.METRICS_INCLUDE_DEFAULT !== 'false',
    includeHttpMetrics: process.env.METRICS_INCLUDE_HTTP !== 'false',
    includeSystemMetrics: process.env.METRICS_INCLUDE_SYSTEM !== 'false',
    prefix: process.env.METRICS_PREFIX ?? 'rooxel_main_api',
  };
});
