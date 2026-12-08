import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class DeviceResponseDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'Account ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  accountId: string;

  @ApiProperty({ description: 'Device name', example: "John's iPhone" })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Device type',
    example: 'mobile',
    enum: ['mobile', 'desktop', 'tablet', 'tv', 'other'],
  })
  @Expose()
  type: string;

  @ApiPropertyOptional({
    description: 'Device fingerprint',
    example: 'fp_abc123...',
  })
  @Expose()
  fingerprint?: string;

  @ApiPropertyOptional({
    description: 'User agent',
    example: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  })
  @Expose()
  userAgent?: string;

  @ApiPropertyOptional({
    description: 'Last IP address',
    example: '192.168.1.1',
  })
  @Expose()
  lastIpAddress?: string;

  @ApiPropertyOptional({ description: 'Last country', example: 'US' })
  @Expose()
  lastCountry?: string;

  @ApiPropertyOptional({ description: 'Trusted device', example: true })
  @Expose()
  trusted?: boolean;

  @ApiProperty({
    description: 'Status',
    example: 'active',
    enum: ['active', 'revoked', 'expired'],
  })
  @Expose()
  status: string;

  @ApiPropertyOptional({
    description: 'Revocation reason',
    example: 'User requested revocation',
  })
  @Expose()
  revocationReason?: string;

  @ApiProperty({
    description: 'First seen',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  firstSeenAt: Date;

  @ApiProperty({
    description: 'Last seen',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  lastSeenAt: Date;

  @ApiPropertyOptional({
    description: 'Revoked at',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  revokedAt?: Date;
}
