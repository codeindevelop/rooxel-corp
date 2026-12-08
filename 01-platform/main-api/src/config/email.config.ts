import { registerAs } from '@nestjs/config';

export interface EmailConfig {
  enabled: boolean;
  mailer: string;
  host: string;
  port: number;
  username: string | undefined;
  password: string | undefined;
  encryption: string | undefined;
  fromAddress: string;
  fromName: string;
}

function parseNullableString(value: string | undefined): string | undefined {
  if (!value || value === 'null' || value === 'undefined') {
    return undefined;
  }
  return value;
}

export default registerAs('email', (): EmailConfig => {
  return {
    enabled: process.env.MAIL_ENABLED !== 'false',
    mailer: process.env.MAIL_MAILER ?? 'smtp',
    host: process.env.MAIL_HOST ?? '127.0.0.1',
    port: parseInt(process.env.MAIL_PORT ?? '1025', 10),
    username: parseNullableString(process.env.MAIL_USERNAME),
    password: parseNullableString(process.env.MAIL_PASSWORD),
    encryption: parseNullableString(process.env.MAIL_ENCRYPTION),
    fromAddress: process.env.MAIL_FROM_ADDRESS ?? 'no-reply@rooxel.com',
    fromName: process.env.MAIL_FROM_NAME ?? 'Rooxel',
  };
});
