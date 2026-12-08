import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { AccountService } from '../../account/account.service.js';
import { AccountLifecycleService } from '../../account/services/account-lifecycle.service.js';
import { AdminSuspendAccountDto } from '../dto/admin-suspend-account.dto.js';
import { AdminReactivateAccountDto } from '../dto/admin-reactivate-account.dto.js';
import { AdminCloseAccountDto } from '../dto/admin-close-account.dto.js';
import { AccountResponseDto } from '../../account/dto/account-response.dto.js';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminAccountService {
  private readonly logger = new Logger(AdminAccountService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly accountService: AccountService,
    private readonly accountLifecycleService: AccountLifecycleService,
  ) {}

  async listAccounts(
    page: number = 1,
    limit: number = 20,
    status?: string,
    search?: string,
  ): Promise<{
    data: AccountResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.accountService.findAll(page, limit, status, search);
  }

  async getAccount(id: string): Promise<AccountResponseDto> {
    return this.accountService.findOne(id);
  }

  async suspendAccount(
    id: string,
    suspendAccountDto: AdminSuspendAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountLifecycleService.suspend(id, suspendAccountDto);
  }

  async reactivateAccount(
    id: string,
    reactivateAccountDto: AdminReactivateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountLifecycleService.reactivate(id, reactivateAccountDto);
  }

  async closeAccount(
    id: string,
    closeAccountDto: AdminCloseAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountLifecycleService.close(id, closeAccountDto);
  }

  async adminPasswordReset(
    id: string,
  ): Promise<{ success: boolean; temporaryPassword?: string }> {
    const account = await this.accountService.findOne(id);

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    // Generate temporary password
    const temporaryPassword = randomBytes(16).toString('base64url');
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(temporaryPassword, saltRounds);

    // Update credential
    await this.prisma.credential.upsert({
      where: { identityId: account.identityId },
      create: {
        identityId: account.identityId,
        passwordHash,
      },
      update: {
        passwordHash,
        updatedAt: new Date(),
      },
    });

    // Revoke all sessions for security
    await this.prisma.session.updateMany({
      where: { accountId: id },
      data: {
        status: 'revoked',
        revocationReason: 'password_changed',
        revokedAt: new Date(),
      },
    });

    this.logger.log(`Admin password reset for account: ${id}`);

    return { success: true, temporaryPassword };
  }
}
