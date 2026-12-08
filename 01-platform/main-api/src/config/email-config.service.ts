import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmailConfig } from './email.config.js';

@Injectable()
export class EmailConfigService {
  private readonly config: EmailConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = this.configService.get<EmailConfig>('email')!;
  }

  get enabled(): boolean {
    return this.config.enabled;
  }

  get mailer(): string {
    return this.config.mailer;
  }

  get host(): string {
    return this.config.host;
  }

  get port(): number {
    return this.config.port;
  }

  get username(): string | undefined {
    return this.config.username;
  }

  get password(): string | undefined {
    return this.config.password;
  }

  get encryption(): string | undefined {
    return this.config.encryption;
  }

  get fromAddress(): string {
    return this.config.fromAddress;
  }

  get fromName(): string {
    return this.config.fromName;
  }

  getConnectionOptions(): Record<string, unknown> {
    return {
      host: this.config.host,
      port: this.config.port,
      secure: this.config.encryption === 'ssl',
      tls: this.config.encryption === 'tls' ? {} : undefined,
      auth:
        this.config.username && this.config.password
          ? {
              user: this.config.username,
              pass: this.config.password,
            }
          : undefined,
    };
  }
}
