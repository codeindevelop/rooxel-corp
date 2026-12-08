import { Injectable, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { AccountService } from '../account.service.js';
import { SuspendAccountDto } from '../dto/suspend-account.dto.js';
import { ReactivateAccountDto } from '../dto/reactivate-account.dto.js';
import { CloseAccountDto } from '../dto/close-account.dto.js';
import { AccountResponseDto } from '../dto/account-response.dto.js';
import { AccountStatus } from '../dto/account-status.enum.js';

@Injectable()
export class AccountLifecycleService {
  private readonly logger = new Logger(AccountLifecycleService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly accountService: AccountService,
  ) {}

  async suspend(
    id: string,
    suspendAccountDto: SuspendAccountDto,
  ): Promise<AccountResponseDto> {
    const account = await this.accountService.findOne(id);

    if (account.status === AccountStatus.CLOSED) {
      throw new ConflictException('Cannot suspend a closed account');
    }

    if (account.status === AccountStatus.SUSPENDED) {
      throw new ConflictException('Account is already suspended');
    }

    const suspendedUntil = suspendAccountDto.suspendedUntil
      ? new Date(suspendAccountDto.suspendedUntil)
      : null;

    const updatedAccount = await this.prisma.account.update({
      where: { id },
      data: {
        status: AccountStatus.SUSPENDED,
        suspensionReason: suspendAccountDto.reason,
        suspendedUntil,
      },
      include: { identity: { select: { email: true } } },
    });

    this.logger.log(
      `Account suspended: ${id}, reason: ${suspendAccountDto.reason}`,
    );

    // TODO: Emit account.suspended event
    // await this.eventPublisher.publish('identity.account.suspended.v1', { ... });

    return this.accountService.toResponseDto(updatedAccount);
  }

  async reactivate(
    id: string,
    reactivateAccountDto: ReactivateAccountDto,
  ): Promise<AccountResponseDto> {
    const account = await this.accountService.findOne(id);

    if (account.status === AccountStatus.CLOSED) {
      throw new ConflictException('Cannot reactivate a closed account');
    }

    if (account.status !== AccountStatus.SUSPENDED) {
      throw new ConflictException('Only suspended accounts can be reactivated');
    }

    const updatedAccount = await this.prisma.account.update({
      where: { id },
      data: {
        status: AccountStatus.ACTIVE,
        suspensionReason: null,
        suspendedUntil: null,
      },
      include: { identity: { select: { email: true } } },
    });

    this.logger.log(
      `Account reactivated: ${id}, reason: ${reactivateAccountDto.reason}`,
    );

    // TODO: Emit account.reactivated event
    // await this.eventPublisher.publish('identity.account.reactivated.v1', { ... });

    return this.accountService.toResponseDto(updatedAccount);
  }

  async close(
    id: string,
    closeAccountDto: CloseAccountDto,
  ): Promise<AccountResponseDto> {
    const account = await this.accountService.findOne(id);

    if (account.status === AccountStatus.CLOSED) {
      throw new ConflictException('Account is already closed');
    }

    // Validate confirmation token if provided
    if (closeAccountDto.confirmationToken) {
      // In a real implementation, this would validate against a generated token
      // For now, we'll just check it matches a pattern
      if (!closeAccountDto.confirmationToken.startsWith('CONFIRM_')) {
        throw new ConflictException('Invalid confirmation token');
      }
    }

    const updatedAccount = await this.prisma.account.update({
      where: { id },
      data: {
        status: AccountStatus.CLOSED,
        closureReason: closeAccountDto.reason,
        closedAt: new Date(),
      },
      include: { identity: { select: { email: true } } },
    });

    this.logger.log(`Account closed: ${id}, reason: ${closeAccountDto.reason}`);

    // If deleteData is true, we would also delete related data
    if (closeAccountDto.deleteData) {
      // This would be handled by a separate job or worker
      // await this.scheduleDataDeletion(id);
    }

    // TODO: Emit account.closed event
    // await this.eventPublisher.publish('identity.account.closed.v1', { ... });

    return this.accountService.toResponseDto(updatedAccount);
  }
}
