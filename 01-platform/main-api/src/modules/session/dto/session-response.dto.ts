import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { SessionStatus } from './session-status.enum.js';
import { RevokeReason } from './revoke-reason.enum.js';

export class SessionResponseDto {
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
    description: 'Identity ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  identityId: string;

  @ApiPropertyOptional({ description: 'Client ID', example: 'client_123' })
  @Expose()
  clientId?: string;

  @ApiPropertyOptional({ description: 'Device ID', example: 'device_abc123' })
  @Expose()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Device name', example: "John's iPhone" })
  @Expose()
  deviceName?: string;

  @ApiPropertyOptional({
    description: 'Device type',
    example: 'mobile',
    enum: ['mobile', 'desktop', 'tablet', 'tv', 'other'],
  })
  @Expose()
  deviceType?: string;

  @ApiPropertyOptional({
    description: 'User agent',
    example: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  })
  @Expose()
  userAgent?: string;

  @ApiPropertyOptional({ description: 'IP address', example: '192.168.1.1' })
  @Expose()
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'Country code', example: 'US' })
  @Expose()
  country?: string;

  @ApiPropertyOptional({ description: 'City', example: 'San Francisco' })
  @Expose()
  city?: string;

  @ApiProperty({ description: 'MFA verified', example: false })
  @Expose()
  mfaVerified: boolean;

  @ApiProperty({ description: 'Passkey used', example: false })
  @Expose()
  passkeyUsed: boolean;

  @ApiProperty({ description: 'Risk score', example: 0.1 })
  @Expose()
  riskScore: number;

  @ApiProperty({
    description: 'Session status',
    enum: SessionStatus,
    example: SessionStatus.ACTIVE,
  })
  @Expose()
  status: SessionStatus;

  @ApiPropertyOptional({
    description: 'Revocation reason',
    enum: RevokeReason,
    example: RevokeReason.USER_REQUEST,
  })
  @Expose()
  revocationReason?: RevokeReason;

  @ApiPropertyOptional({
    description: 'Revocation details',
    example: 'User clicked "Sign out everywhere"',
  })
  @Expose()
  revocationDetails?: string;

  @ApiPropertyOptional({ description: 'Revoked by admin', example: false })
  @Expose()
  revokedByAdmin?: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    description: 'Last activity timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  lastActivityAt: Date;

  @ApiProperty({
    description: 'Expiration timestamp',
    example: '2026-01-16T10:30:00.000Z',
  })
  @Expose()
  expiresAt: Date;

  @ApiPropertyOptional({
    description: 'Revocation timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  revokedAt?: Date;
}
