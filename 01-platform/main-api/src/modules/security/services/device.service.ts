import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { SessionService } from '../../session/session.service.js';
import { DeviceRevokeDto } from '../dto/device-revoke.dto.js';
import { DeviceResponseDto } from '../dto/device-response.dto.js';

@Injectable()
export class DeviceService {
  private readonly logger = new Logger(DeviceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionService: SessionService,
  ) {}

  async getDevices(accountId: string): Promise<DeviceResponseDto[]> {
    const devices = await this.prisma.device.findMany({
      where: { accountId },
      orderBy: { lastSeenAt: 'desc' },
    });

    return devices.map((device) => this.toResponseDto(device));
  }

  async revokeDevice(
    deviceId: string,
    deviceRevokeDto: DeviceRevokeDto,
  ): Promise<DeviceResponseDto> {
    const device = await this.prisma.device.findUnique({
      where: { id: deviceId },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    if (device.status === 'revoked') {
      throw new ConflictException('Device is already revoked');
    }

    // Revoke all sessions for this device
    await this.sessionService.revokeAllForAccount(device.accountId);

    const updatedDevice = await this.prisma.device.update({
      where: { id: deviceId },
      data: {
        status: 'revoked',
        revocationReason: deviceRevokeDto.reason,
        revokedAt: new Date(),
      },
    });

    this.logger.log(
      `Device revoked: ${deviceId}, reason: ${deviceRevokeDto.reason}`,
    );

    return this.toResponseDto(updatedDevice);
  }

  async getDeviceSessions(deviceId: string): Promise<unknown[]> {
    const device = await this.prisma.device.findUnique({
      where: { id: deviceId },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    return this.sessionService.findByAccount(device.accountId);
  }

  async registerDevice(data: {
    accountId: string;
    name: string;
    type: string;
    fingerprint?: string;
    userAgent?: string;
    ipAddress?: string;
    country?: string;
    trusted?: boolean;
  }): Promise<DeviceResponseDto> {
    const device = await this.prisma.device.create({
      data: {
        accountId: data.accountId,
        name: data.name,
        type: data.type,
        fingerprint: data.fingerprint,
        userAgent: data.userAgent,
        lastIpAddress: data.ipAddress,
        lastCountry: data.country,
        trusted: data.trusted ?? false,
        status: 'active',
      },
    });

    return this.toResponseDto(device);
  }

  async updateDeviceLastSeen(
    deviceId: string,
    ipAddress?: string,
    country?: string,
  ): Promise<void> {
    await this.prisma.device.update({
      where: { id: deviceId },
      data: {
        lastSeenAt: new Date(),
        lastIpAddress: ipAddress,
        lastCountry: country,
      },
    });
  }

  private toResponseDto(device: {
    id: string;
    accountId: string;
    name: string;
    type: string;
    fingerprint?: string | null;
    userAgent?: string | null;
    lastIpAddress?: string | null;
    lastCountry?: string | null;
    trusted?: boolean | null;
    status: string;
    revocationReason?: string | null;
    firstSeenAt: Date;
    lastSeenAt: Date;
    revokedAt?: Date | null;
  }): DeviceResponseDto {
    return {
      id: device.id,
      accountId: device.accountId,
      name: device.name,
      type: device.type,
      fingerprint: device.fingerprint ?? undefined,
      userAgent: device.userAgent ?? undefined,
      lastIpAddress: device.lastIpAddress ?? undefined,
      lastCountry: device.lastCountry ?? undefined,
      trusted: device.trusted ?? undefined,
      status: device.status,
      revocationReason: device.revocationReason ?? undefined,
      firstSeenAt: device.firstSeenAt,
      lastSeenAt: device.lastSeenAt,
      revokedAt: device.revokedAt ?? undefined,
    };
  }
}
