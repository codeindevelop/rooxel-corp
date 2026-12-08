import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { HealthModule } from './health/health.module.js';
import { LoggerModule } from './logger/logger.module.js';
import { ConfigurationModule } from './config/config.module.js';
import { InfrastructureModule } from './infrastructure/infrastructure.module.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { AccountModule } from './modules/account/account.module.js';
import { SessionModule } from './modules/session/session.module.js';
import { AuthenticationModule } from './modules/authentication/authentication.module.js';
import { AuthorizationModule } from './modules/authorization/authorization.module.js';
import { AdministrationModule } from './modules/administration/administration.module.js';
import { SecurityModule } from './modules/security/security.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Observability
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'rooxel-main-api',
    }),

    // Configuration
    ConfigurationModule,

    // Core infrastructure
    InfrastructureModule,
    LoggerModule,
    HealthModule,

    // Domain modules
    IdentityModule,
    AccountModule,
    SessionModule,
    AuthenticationModule,
    AuthorizationModule,
    AdministrationModule,
    SecurityModule,
  ],
})
export class AppModule {}
