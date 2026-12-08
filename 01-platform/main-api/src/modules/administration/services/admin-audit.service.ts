import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { AdminAuditQueryDto } from '../dto/admin-audit-query.dto.js';

@Injectable()
export class AdminAuditService {
  private readonly logger = new Logger(AdminAuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async queryAuditLogs(
    query: AdminAuditQueryDto,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 50, 1000);
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.startDate || query.endDate) {
      where.timestamp = {};
      if (query.startDate) {
        (where.timestamp as { gte: Date }).gte = new Date(query.startDate);
      }
      if (query.endDate) {
        (where.timestamp as { lte: Date }).lte = new Date(query.endDate);
      }
    }

    if (query.actorId) {
      where.actorId = query.actorId;
    }

    if (query.targetId) {
      where.targetId = query.targetId;
    }

    if (query.eventType) {
      where.eventType = query.eventType;
    }

    if (query.action) {
      where.action = query.action;
    }

    if (query.result) {
      where.result = query.result;
    }

    const sortBy = query.sortBy ?? 'timestamp';
    const sortOrder = query.sortOrder ?? 'desc';

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: logs,
      total,
      page,
      limit,
    };
  }

  async exportAuditLogs(
    _query: AdminAuditQueryDto,
  ): Promise<{ downloadUrl: string }> {
    // In a real implementation, this would generate a CSV/JSON file and upload to object storage
    // For now, return a mock download URL
    this.logger.log('Audit log export requested');

    return {
      downloadUrl: `/api/v1/admin/audit/export/download/${Date.now()}.json`,
    };
  }
}
