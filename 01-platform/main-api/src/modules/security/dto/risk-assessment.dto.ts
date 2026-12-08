import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum RiskAction {
  SIGN_IN = 'sign_in',
  PASSWORD_CHANGE = 'password_change',
  MFA_ENROLL = 'mfa_enroll',
  MFA_DISABLE = 'mfa_disable',
  PASSKEY_REGISTER = 'passkey_register',
  ACCOUNT_RECOVERY = 'account_recovery',
  ADMIN_ACTION = 'admin_action',
}

export class RiskAssessmentDto {
  @ApiProperty({
    description: 'Account ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString()
  accountId: string;

  @ApiProperty({
    description: 'Action being assessed',
    enum: RiskAction,
    example: RiskAction.SIGN_IN,
  })
  @IsEnum(RiskAction)
  action: RiskAction;

  @ApiPropertyOptional({ description: 'IP address', example: '192.168.1.1' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({
    description: 'User agent',
    example: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  })
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiPropertyOptional({ description: 'Device ID', example: 'device_abc123' })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Country code', example: 'US' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Is new device', default: false })
  @IsOptional()
  @IsBoolean()
  isNewDevice?: boolean = false;

  @ApiPropertyOptional({ description: 'Is new location', default: false })
  @IsOptional()
  @IsBoolean()
  isNewLocation?: boolean = false;

  @ApiPropertyOptional({ description: 'Previous failed attempts', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  failedAttempts?: number = 0;

  @ApiPropertyOptional({
    description: 'Velocity check (actions per hour)',
    default: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  velocity?: number = 0;
}
