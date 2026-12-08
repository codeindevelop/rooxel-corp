import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class SecurityEventResponseDto {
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

  @ApiProperty({
    description: 'Event type',
    example: 'sign_in_failed',
    enum: [
      'sign_in',
      'sign_in_failed',
      'password_change',
      'mfa_enroll',
      'mfa_disable',
      'passkey_register',
      'passkey_revoke',
      'device_added',
      'device_revoked',
      'admin_action',
    ],
  })
  @Expose()
  eventType: string;

  @ApiProperty({
    description: 'Severity',
    example: 'medium',
    enum: ['low', 'medium', 'high', 'critical'],
  })
  @Expose()
  severity: string;

  @ApiPropertyOptional({ description: 'IP address', example: '192.168.1.1' })
  @Expose()
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'User agent', example: 'Mozilla/5.0...' })
  @Expose()
  userAgent?: string;

  @ApiPropertyOptional({ description: 'Device ID', example: 'device_abc123' })
  @Expose()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Country', example: 'US' })
  @Expose()
  country?: string;

  @ApiPropertyOptional({
    description: 'Metadata',
    example: { failedAttempts: 3 },
  })
  @Expose()
  metadata?: Record<string, unknown>;

  @ApiProperty({
    description: 'Timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  timestamp: Date;
}
