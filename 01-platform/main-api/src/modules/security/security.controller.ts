import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SecurityService } from './security.service.js';
import { RiskService } from './services/risk.service.js';
import { DeviceService } from './services/device.service.js';
import { RiskAssessmentDto } from './dto/risk-assessment.dto.js';
import { DeviceRevokeDto } from './dto/device-revoke.dto.js';
import { SecurityEventResponseDto } from './dto/security-event-response.dto.js';
import { DeviceResponseDto } from './dto/device-response.dto.js';

@ApiTags('Security')
@ApiBearerAuth()
@Controller('security')
export class SecurityController {
  constructor(
    private readonly securityService: SecurityService,
    private readonly riskService: RiskService,
    private readonly deviceService: DeviceService,
  ) {}

  @Post('risk/assess')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assess risk for an action' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Risk assessment result' })
  async assessRisk(
    @Body() riskAssessmentDto: RiskAssessmentDto,
  ): Promise<{ riskScore: number; factors: string[]; action: string }> {
    return this.riskService.assessRisk(riskAssessmentDto);
  }

  @Get('events')
  @ApiOperation({ summary: 'Get security events' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Security events',
    type: [SecurityEventResponseDto],
  })
  async getSecurityEvents(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
    @Query('accountId') accountId?: string,
    @Query('eventType') eventType?: string,
    @Query('severity') severity?: string,
  ): Promise<{
    data: SecurityEventResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.securityService.getSecurityEvents(
      page,
      limit,
      accountId,
      eventType,
      severity,
    );
  }

  @Get('devices')
  @ApiOperation({ summary: 'Get registered devices' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of devices',
    type: [DeviceResponseDto],
  })
  async getDevices(
    @Query('accountId') accountId: string,
  ): Promise<DeviceResponseDto[]> {
    return this.deviceService.getDevices(accountId);
  }

  @Delete('devices/:deviceId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke device' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device revoked',
    type: DeviceResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Device not found',
  })
  async revokeDevice(
    @Param('deviceId') deviceId: string,
    @Body() deviceRevokeDto: DeviceRevokeDto,
  ): Promise<DeviceResponseDto> {
    return this.deviceService.revokeDevice(deviceId, deviceRevokeDto);
  }

  @Get('devices/:deviceId/sessions')
  @ApiOperation({ summary: 'Get sessions for a device' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Device sessions' })
  async getDeviceSessions(
    @Param('deviceId') deviceId: string,
  ): Promise<unknown[]> {
    return this.deviceService.getDeviceSessions(deviceId);
  }
}
