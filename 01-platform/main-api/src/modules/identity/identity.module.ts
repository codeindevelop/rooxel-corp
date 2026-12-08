import { Module } from '@nestjs/common';
import { IdentityRepository } from './repositories/contracts/identity.repository.js';
import { PrismaIdentityRepository } from './repositories/prisma/prisma-identity.repository.js';

// Controllers
import { CreateIdentityController } from './controllers/create-identity/create-identity.controller.js';
import { ListIdentitiesController } from './controllers/list-identities/list-identities.controller.js';
import { GetIdentityController } from './controllers/get-identity/get-identity.controller.js';
import { UpdateIdentityController } from './controllers/update-identity/update-identity.controller.js';
import { DeleteIdentityController } from './controllers/delete-identity/delete-identity.controller.js';

// Services
import { CreateIdentityService } from './services/create-identity/create-identity.service.js';
import { ListIdentitiesService } from './services/list-identities/list-identities.service.js';
import { GetIdentityService } from './services/get-identity/get-identity.service.js';
import { UpdateIdentityService } from './services/update-identity/update-identity.service.js';
import { DeleteIdentityService } from './services/delete-identity/delete-identity.service.js';

// Queries
import { GetIdentityQuery } from './queries/get-identity/get-identity.query.js';
import { ListIdentitiesQuery } from './queries/list-identities/list-identities.query.js';
import { FindIdentityByEmailQuery } from './queries/find-identity-by-email/find-identity-by-email.query.js';

// Listeners
import { IdentityCreatedListener } from './listeners/identity-created/identity-created.listener.js';

// Jobs
import { SendIdentityWelcomeMessageJob } from './jobs/send-identity-welcome-message/send-identity-welcome-message.job.js';

@Module({
  controllers: [
    CreateIdentityController,
    ListIdentitiesController,
    GetIdentityController,
    UpdateIdentityController,
    DeleteIdentityController,
  ],
  providers: [
    // Repository
    {
      provide: IdentityRepository,
      useClass: PrismaIdentityRepository,
    },
    // Services
    CreateIdentityService,
    ListIdentitiesService,
    GetIdentityService,
    UpdateIdentityService,
    DeleteIdentityService,
    // Queries
    GetIdentityQuery,
    ListIdentitiesQuery,
    FindIdentityByEmailQuery,
    // Listeners
    IdentityCreatedListener,
    // Jobs
    SendIdentityWelcomeMessageJob,
  ],
  exports: [
    IdentityRepository,
    CreateIdentityService,
    ListIdentitiesService,
    GetIdentityService,
    UpdateIdentityService,
    DeleteIdentityService,
    GetIdentityQuery,
    ListIdentitiesQuery,
    FindIdentityByEmailQuery,
  ],
})
export class IdentityModule {}
