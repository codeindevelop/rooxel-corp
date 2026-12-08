import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/prisma/prisma.service.js';
import {
  AccountRepository,
  CreateAccountData,
  UpdateAccountData,
} from '../contracts/account.repository.js';
import { Account } from '@prisma/client';

@Injectable()
export class PrismaAccountRepository implements AccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Account | null> {
    return this.prisma.account.findUnique({
      where: { id },
      include: { identity: { select: { email: true } } },
    });
  }

  async findByIdentityId(identityId: string): Promise<Account | null> {
    return this.prisma.account.findUnique({
      where: { identityId },
      include: { identity: { select: { email: true } } },
    });
  }

  async findAll(
    page: number,
    limit: number,
    status?: string,
    search?: string,
  ): Promise<{ data: Account[]; total: number }> {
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
        { identity: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.account.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { identity: { select: { email: true } } },
      }),
      this.prisma.account.count({ where }),
    ]);

    return { data, total };
  }

  async create(data: CreateAccountData): Promise<Account> {
    return this.prisma.account.create({
      data: {
        identityId: data.identityId,
        status: data.status ?? 'pending',
        type: data.type ?? 'personal',
        givenName: data.givenName ?? null,
        familyName: data.familyName ?? null,
        middleName: data.middleName ?? null,
        preferredName: data.preferredName ?? null,
        avatarUrl: data.avatarUrl ?? null,
        bio: data.bio ?? null,
        website: data.website ?? null,
        company: data.company ?? null,
        jobTitle: data.jobTitle ?? null,
      },
    });
  }

  async update(id: string, data: UpdateAccountData): Promise<Account> {
    return this.prisma.account.update({
      where: { id },
      data: {
        type: data.type ?? undefined,
        givenName: data.givenName,
        familyName: data.familyName,
        middleName: data.middleName,
        preferredName: data.preferredName,
        avatarUrl: data.avatarUrl,
        bio: data.bio,
        website: data.website,
        company: data.company,
        jobTitle: data.jobTitle,
      },
      include: { identity: { select: { email: true } } },
    });
  }

  async updateStatus(id: string, status: string): Promise<Account> {
    return this.prisma.account.update({
      where: { id },
      data: { status },
      include: { identity: { select: { email: true } } },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.account.delete({ where: { id } });
  }
}
