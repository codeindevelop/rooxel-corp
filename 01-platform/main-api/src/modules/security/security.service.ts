import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { SecurityEventResponseDto } from './dto/security-event-response.dto.js';

@Injectable()
export class SecurityService {
  constructor(private readonly prisma: PrismaService) {}

  async getSecurityEvents(
    page: number = 1,
    limit: number = 50,
    accountId?: string,
    eventType?: string,
    severity?: string,
  ): Promise<{
    data: SecurityEventResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100);

    const where: Record<string, unknown> = {};

    if (accountId) {
      where.accountId = accountId;
    }

    if (eventType) {
      where.eventType = eventType;
    }

    if (severity) {
      where.severity = severity;
    }

    const [events, total] = await Promise.all([
      this.prisma.securityEvent.findMany({
        where,
        skip,
        take,
        orderBy: { timestamp: 'desc' },
      }),
      this.prisma.securityEvent.count({ where }),
    ]);

    return {
      data: events.map((event) => this.toResponseDto(event)),
      total,
      page,
      limit: take,
    };
  }

  async logEvent(data: {
    accountId: string;
    eventType: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    ipAddress?: string;
    userAgent?: string;
    deviceId?: string;
    country?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    await this.prisma.securityEvent.create({
      data: {
        ...data,
        metadata: data.metadata as Prisma.InputJsonValue | undefined,
      },
    });
  }

  private toResponseDto(event: {
    id: string;
    accountId: string;
    eventType: string;
    severity: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    deviceId?: string | null;
    country?: string | null;
    metadata?: Prisma.JsonValue | null;
    timestamp: Date;
  }): SecurityEventResponseDto {
    return {
      id: event.id,
      accountId: event.accountId,
      eventType: event.eventType,
      severity: event.severity,
      ipAddress: event.ipAddress ?? undefined,
      userAgent: event.userAgent ?? undefined,
      deviceId: event.deviceId ?? undefined,
      country: event.country ?? undefined,
      metadata: (event.metadata as Record<string, unknown> | null) ?? undefined,
      timestamp: event.timestamp,
    };
  }
}
