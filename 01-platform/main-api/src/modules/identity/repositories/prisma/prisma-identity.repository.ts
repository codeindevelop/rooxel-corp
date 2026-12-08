import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/prisma/prisma.service.js';
import {
  IdentityRepository,
  CreateIdentityData,
  UpdateIdentityData,
} from '../contracts/identity.repository.js';
import { Identity } from '@prisma/client';

@Injectable()
export class PrismaIdentityRepository implements IdentityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<Identity | null> {
    return this.prisma.identity.findUnique({
      where: { email },
    });
  }

  async findByUsername(username: string): Promise<Identity | null> {
    return this.prisma.identity.findUnique({
      where: { username },
    });
  }

  async findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<Identity | null> {
    return this.prisma.identity.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });
  }

  async findById(id: string): Promise<Identity | null> {
    return this.prisma.identity.findUnique({
      where: { id },
    });
  }

  async findAll(
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Identity[]; total: number }> {
    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100);

    const where = search
      ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' as const } },
            { username: { contains: search, mode: 'insensitive' as const } },
            { displayName: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.identity.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.identity.count({ where }),
    ]);

    return { data, total };
  }

  async create(data: CreateIdentityData): Promise<Identity> {
    return this.prisma.identity.create({
      data: {
        email: data.email,
        username: data.username,
        displayName: data.displayName,
        phoneNumber: data.phoneNumber ?? null,
        locale: data.locale ?? 'en',
        timezone: data.timezone ?? 'UTC',
        status: data.status ?? 'pending',
        emailVerified: data.emailVerified ?? false,
        phoneVerified: data.phoneVerified ?? false,
        mfaEnabled: data.mfaEnabled ?? false,
      },
    });
  }

  async update(id: string, data: UpdateIdentityData): Promise<Identity> {
    return this.prisma.identity.update({
      where: { id },
      data: {
        email: data.email ?? undefined,
        username: data.username ?? undefined,
        displayName: data.displayName ?? undefined,
        phoneNumber: data.phoneNumber,
        locale: data.locale ?? undefined,
        timezone: data.timezone ?? undefined,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.identity.delete({ where: { id } });
  }
}
