import { registerAs } from '@nestjs/config';

export interface SessionConfig {
  secret: string;
  expiresIn: string;
  refreshInterval: string;
  maxConcurrentSessions: number;
  cookie: {
    secure: boolean;
    httpOnly: boolean;
    sameSite: 'strict' | 'lax' | 'none';
    domain: string | undefined;
    path: string;
    maxAge: number;
  };
  redis: {
    keyPrefix: string;
    ttl: number;
  };
  rememberMe: {
    expiresIn: string;
    maxAge: number;
  };
}

export default registerAs('session', (): SessionConfig => {
  const isProduction = process.env.NODE_ENV === 'production';
  const defaultExpiresIn = process.env.SESSION_EXPIRES_IN ?? '24h';
  const refreshInterval = process.env.SESSION_REFRESH_INTERVAL ?? '1h';

  return {
    secret:
      process.env.SESSION_SECRET ??
      'dev_session_secret_change_in_production_min_32_chars',
    expiresIn: defaultExpiresIn,
    refreshInterval,
    maxConcurrentSessions: parseInt(
      process.env.MAX_CONCURRENT_SESSIONS ?? '10',
      10,
    ),
    cookie: {
      secure: isProduction,
      httpOnly: true,
      sameSite: isProduction ? 'none' : 'lax',
      domain: process.env.SESSION_COOKIE_DOMAIN,
      path: '/',
      maxAge: parseTtlToMs(defaultExpiresIn),
    },
    redis: {
      keyPrefix:
        process.env.SESSION_REDIS_KEY_PREFIX ?? 'rooxel:identity:session:',
      ttl: parseTtlToMs(defaultExpiresIn) / 1000,
    },
    rememberMe: {
      expiresIn: process.env.SESSION_REMEMBER_ME_EXPIRES_IN ?? '30d',
      maxAge: parseTtlToMs(process.env.SESSION_REMEMBER_ME_EXPIRES_IN ?? '30d'),
    },
  };
});

function parseTtlToMs(ttlString: string): number {
  const match = ttlString.match(/^(\d+)([smhd])$/);
  if (!match) {
    return 24 * 60 * 60 * 1000; // Default 24h
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 's':
      return value * 1000;
    case 'm':
      return value * 60 * 1000;
    case 'h':
      return value * 60 * 60 * 1000;
    case 'd':
      return value * 24 * 60 * 60 * 1000;
    default:
      return 24 * 60 * 60 * 1000;
  }
}
