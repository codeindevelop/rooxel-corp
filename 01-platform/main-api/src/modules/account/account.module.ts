import { Module } from '@nestjs/common';
import { AccountRepository } from './repositories/contracts/account.repository.js';
import { PrismaAccountRepository } from './repositories/prisma/prisma-account.repository.js';
import { IdentityModule } from '../identity/identity.module.js';

// Controllers
import { CreateAccountController } from './controllers/create-account/create-account.controller.js';
import { ListAccountsController } from './controllers/list-accounts/list-accounts.controller.js';
import { GetAccountController } from './controllers/get-account/get-account.controller.js';
import { UpdateAccountController } from './controllers/update-account/update-account.controller.js';
import { SuspendAccountController } from './controllers/suspend-account/suspend-account.controller.js';
import { ReactivateAccountController } from './controllers/reactivate-account/reactivate-account.controller.js';
import { CloseAccountController } from './controllers/close-account/close-account.controller.js';
import { DeleteAccountController } from './controllers/delete-account/delete-account.controller.js';

// Services
import { AccountService } from './account.service.js';
import { AccountLifecycleService } from './services/account-lifecycle.service.js';
import { CreateAccountService } from './services/create-account/create-account.service.js';
import { ListAccountsService } from './services/list-accounts/list-accounts.service.js';
import { GetAccountService } from './services/get-account/get-account.service.js';
import { UpdateAccountService } from './services/update-account/update-account.service.js';
import { UpdateAccountStatusService } from './services/update-account-status/update-account-status.service.js';
import { SuspendAccountService } from './services/suspend-account/suspend-account.service.js';
import { ReactivateAccountService } from './services/reactivate-account/reactivate-account.service.js';
import { CloseAccountService } from './services/close-account/close-account.service.js';
import { DeleteAccountService } from './services/delete-account/delete-account.service.js';

// Queries
import { GetAccountQuery } from './queries/get-account/get-account.query.js';
import { ListAccountsQuery } from './queries/list-accounts/list-accounts.query.js';
import { FindAccountByIdentityQuery } from './queries/find-account-by-identity/find-account-by-identity.query.js';

// Listeners
import { AccountCreatedListener } from './listeners/account-created/account-created.listener.js';

// Jobs
import { SendAccountSuspensionNotificationJob } from './jobs/send-account-suspension-notification/send-account-suspension-notification.job.js';

@Module({
  imports: [IdentityModule],
  controllers: [
    CreateAccountController,
    ListAccountsController,
    GetAccountController,
    UpdateAccountController,
    SuspendAccountController,
    ReactivateAccountController,
    CloseAccountController,
    DeleteAccountController,
  ],
  providers: [
    // Repository
    {
      provide: AccountRepository,
      useClass: PrismaAccountRepository,
    },
    // Services
    AccountService,
    AccountLifecycleService,
    CreateAccountService,
    ListAccountsService,
    GetAccountService,
    UpdateAccountService,
    UpdateAccountStatusService,
    SuspendAccountService,
    ReactivateAccountService,
    CloseAccountService,
    DeleteAccountService,
    // Queries
    GetAccountQuery,
    ListAccountsQuery,
    FindAccountByIdentityQuery,
    // Listeners
    AccountCreatedListener,
    // Jobs
    SendAccountSuspensionNotificationJob,
  ],
  exports: [
    AccountRepository,
    AccountService,
    AccountLifecycleService,
    CreateAccountService,
    ListAccountsService,
    GetAccountService,
    UpdateAccountService,
    UpdateAccountStatusService,
    SuspendAccountService,
    ReactivateAccountService,
    CloseAccountService,
    DeleteAccountService,
    GetAccountQuery,
    ListAccountsQuery,
    FindAccountByIdentityQuery,
  ],
})
export class AccountModule {}
