import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { UpdateAccountDto } from './dto/update-account.dto.js';
import { AccountResponseDto } from './dto/account-response.dto.js';
import { AccountStatus } from './dto/account-status.enum.js';

@Injectable()
export class AccountService {
  private readonly logger = new Logger(AccountService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(
    createAccountDto: CreateAccountDto,
  ): Promise<AccountResponseDto> {
    const identity = await this.prisma.identity.findUnique({
      where: { id: createAccountDto.identityId },
    });

    if (!identity) {
      throw new NotFoundException('Identity not found');
    }

    const existingAccount = await this.prisma.account.findUnique({
      where: { identityId: createAccountDto.identityId },
    });

    if (existingAccount) {
      throw new ConflictException('Account already exists for this identity');
    }

    const account = await this.prisma.account.create({
      data: {
        identityId: createAccountDto.identityId,
        status: createAccountDto.status ?? AccountStatus.PENDING,
        type: createAccountDto.type ?? 'personal',
        givenName: createAccountDto.givenName,
        familyName: createAccountDto.familyName,
        middleName: createAccountDto.middleName,
        preferredName: createAccountDto.preferredName,
        avatarUrl: createAccountDto.avatarUrl,
        bio: createAccountDto.bio,
        website: createAccountDto.website,
        company: createAccountDto.company,
        jobTitle: createAccountDto.jobTitle,
      },
    });

    this.logger.log(
      `Account created: ${account.id} for identity: ${createAccountDto.identityId}`,
    );

    return this.toResponseDto(account);
  }

  async findAll(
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
    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100);

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { givenName: { contains: search, mode: 'insensitive' } },
        { familyName: { contains: search, mode: 'insensitive' } },
        { preferredName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [accounts, total] = await Promise.all([
      this.prisma.account.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { identity: { select: { email: true } } },
      }),
      this.prisma.account.count({ where }),
    ]);

    return {
      data: accounts.map((account) => this.toResponseDto(account)),
      total,
      page,
      limit: take,
    };
  }

  async findOne(id: string): Promise<AccountResponseDto> {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: { identity: { select: { email: true } } },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return this.toResponseDto(account);
  }

  async findByIdentityId(
    identityId: string,
  ): Promise<AccountResponseDto | null> {
    const account = await this.prisma.account.findUnique({
      where: { identityId },
      include: { identity: { select: { email: true } } },
    });

    if (!account) {
      return null;
    }

    return this.toResponseDto(account);
  }

  async update(
    id: string,
    updateAccountDto: UpdateAccountDto,
  ): Promise<AccountResponseDto> {
    await this.findOne(id);

    const account = await this.prisma.account.update({
      where: { id },
      data: {
        type: updateAccountDto.type,
        givenName: updateAccountDto.givenName,
        familyName: updateAccountDto.familyName,
        middleName: updateAccountDto.middleName,
        preferredName: updateAccountDto.preferredName,
        avatarUrl: updateAccountDto.avatarUrl,
        bio: updateAccountDto.bio,
        website: updateAccountDto.website,
        company: updateAccountDto.company,
        jobTitle: updateAccountDto.jobTitle,
      },
      include: { identity: { select: { email: true } } },
    });

    this.logger.log(`Account updated: ${account.id}`);

    return this.toResponseDto(account);
  }

  async updateStatus(
    id: string,
    status: AccountStatus,
  ): Promise<AccountResponseDto> {
    await this.findOne(id);

    const account = await this.prisma.account.update({
      where: { id },
      data: { status },
      include: { identity: { select: { email: true } } },
    });

    this.logger.log(`Account status updated: ${account.id} -> ${status}`);

    return this.toResponseDto(account);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.account.delete({ where: { id } });
    this.logger.log(`Account deleted: ${id}`);
  }

  toResponseDto(account: {
    id: string;
    identityId: string;
    status: string;
    type: string;
    givenName?: string | null;
    familyName?: string | null;
    middleName?: string | null;
    preferredName?: string | null;
    avatarUrl?: string | null;
    bio?: string | null;
    website?: string | null;
    company?: string | null;
    jobTitle?: string | null;
    suspensionReason?: string | null;
    suspendedUntil?: Date | null;
    closureReason?: string | null;
    closedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    lastActivityAt?: Date | null;
    identity?: { email: string };
  }): AccountResponseDto {
    const statusEnum =
      AccountStatus[account.status as keyof AccountStatus] ||
      AccountStatus.PENDING;
    const fullName = [account.givenName, account.middleName, account.familyName]
      .filter(Boolean)
      .join(' ');

    return {
      id: account.id,
      identityId: account.identityId,
      status: statusEnum,
      type: account.type,
      givenName: account.givenName ?? undefined,
      familyName: account.familyName ?? undefined,
      middleName: account.middleName ?? undefined,
      preferredName: account.preferredName ?? undefined,
      fullName: fullName || undefined,
      avatarUrl: account.avatarUrl ?? undefined,
      bio: account.bio ?? undefined,
      website: account.website ?? undefined,
      company: account.company ?? undefined,
      jobTitle: account.jobTitle ?? undefined,
      suspensionReason: account.suspensionReason ?? undefined,
      suspendedUntil: account.suspendedUntil ?? undefined,
      closureReason: account.closureReason ?? undefined,
      closedAt: account.closedAt ?? undefined,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      lastActivityAt: account.lastActivityAt ?? undefined,
    };
  }
}
