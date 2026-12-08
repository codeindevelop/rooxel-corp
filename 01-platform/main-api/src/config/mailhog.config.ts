import { registerAs } from '@nestjs/config';

export interface MailhogConfig {
  enabled: boolean;
  host: string;
  smtpPort: number;
  httpPort: number;
  username: string | undefined;
  password: string | undefined;
}

export default registerAs('mailhog', (): MailhogConfig => {
  const enabled = process.env.MAILHOG_ENABLED === 'true';

  return {
    enabled,
    host: process.env.MAILHOG_HOST ?? '127.0.0.1',
    smtpPort: parseInt(process.env.MAILHOG_SMTP_PORT ?? '1025', 10),
    httpPort: parseInt(process.env.MAILHOG_HTTP_PORT ?? '8025', 10),
    username: process.env.MAILHOG_USERNAME ?? undefined,
    password: process.env.MAILHOG_PASSWORD ?? undefined,
  };
});
