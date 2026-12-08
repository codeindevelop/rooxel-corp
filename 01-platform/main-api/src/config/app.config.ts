import { registerAs } from '@nestjs/config';

export interface AppConfig {
  name: string;
  version: string;
  env: string;
  debug: boolean;
  port: number;
  host: string;
  apiPrefix: string;
  corsOrigin: string;
  timezone: string;
  locale: string;
  fallbackLocale: string;
  fakerLocale: string;
  maintenanceDriver: string;
  maintenanceStore: string;
  urls: {
    api: string;
    health: string;
    docs: string;
    oidcDiscovery: string;
    jwks: string;
  };
}

export default registerAs('app', (): AppConfig => {
  const port = parseInt(process.env.PORT ?? '5001', 10);
  const host = process.env.HOST ?? '0.0.0.0';
  const env = process.env.NODE_ENV ?? 'development';
  const baseUrl =
    process.env.APP_URL ?? process.env.APP_BASE_URL ?? `http://${host}:${port}`;

  return {
    name: 'rooxel-main-api',
    version: process.env.APP_VERSION ?? '1.0.0',
    env,
    debug: process.env.APP_DEBUG === 'true',
    port,
    host,
    apiPrefix: 'api',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    timezone: process.env.APP_TIMEZONE ?? 'Asia/Tehran',
    locale: process.env.APP_LOCALE ?? 'en',
    fallbackLocale: process.env.APP_FALLBACK_LOCALE ?? 'en',
    fakerLocale: process.env.APP_FAKER_LOCALE ?? 'en_US',
    maintenanceDriver: process.env.APP_MAINTENANCE_DRIVER ?? 'file',
    maintenanceStore: process.env.APP_MAINTENANCE_STORE ?? 'database',
    urls: {
      api: `${baseUrl}/api`,
      health: `${baseUrl}/api/v1/health`,
      docs: `${baseUrl}/api/docs`,
      oidcDiscovery: `${baseUrl}/api/v1/auth/.well-known/openid-configuration`,
      jwks: `${baseUrl}/api/v1/auth/jwks`,
    },
  };
});
