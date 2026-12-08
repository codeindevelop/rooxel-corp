import {
  IsString,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
  IsIn,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSessionDto {
  @ApiProperty({
    description: 'Account ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString()
  accountId: string;

  @ApiProperty({
    description: 'Identity ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString()
  identityId: string;

  @ApiPropertyOptional({
    description: 'Client ID (OAuth client)',
    example: 'client_123',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({ description: 'Device ID', example: 'device_abc123' })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Device name', example: "John's iPhone" })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  deviceName?: string;

  @ApiPropertyOptional({
    description: 'Device type',
    example: 'mobile',
    enum: ['mobile', 'desktop', 'tablet', 'tv', 'other'],
  })
  @IsOptional()
  @IsEnum(['mobile', 'desktop', 'tablet', 'tv', 'other'])
  deviceType?: string;

  @ApiPropertyOptional({
    description: 'User agent',
    example: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  userAgent?: string;

  @ApiPropertyOptional({ description: 'IP address', example: '192.168.1.1' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'Country code', example: 'US' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  country?: string;

  @ApiPropertyOptional({ description: 'City', example: 'San Francisco' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ description: 'MFA verified', default: false })
  @IsOptional()
  @IsBoolean()
  mfaVerified?: boolean = false;

  @ApiPropertyOptional({ description: 'Passkey used', default: false })
  @IsOptional()
  @IsBoolean()
  passkeyUsed?: boolean = false;

  @ApiPropertyOptional({ description: 'Risk score', example: 0.1 })
  @IsOptional()
  @IsIn([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0])
  riskScore?: number;

  @ApiPropertyOptional({
    description: 'Session TTL in seconds',
    example: 86400,
  })
  @IsOptional()
  @IsIn([3600, 7200, 14400, 28800, 43200, 86400, 604800, 2592000])
  ttl?: number = 86400;
}
