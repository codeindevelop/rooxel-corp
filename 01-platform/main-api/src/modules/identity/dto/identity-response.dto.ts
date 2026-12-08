import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class IdentityResponseDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  id: string;

  @ApiProperty({ description: 'Email address', example: 'user@example.com' })
  @Expose()
  email: string;

  @ApiProperty({ description: 'Username', example: 'johndoe' })
  @Expose()
  username: string;

  @ApiProperty({ description: 'Display name', example: 'John Doe' })
  @Expose()
  displayName: string;

  @ApiPropertyOptional({
    description: 'Phone number in E.164 format',
    example: '+15551234567',
  })
  @Expose()
  phoneNumber?: string;

  @ApiPropertyOptional({ description: 'Preferred language', example: 'en' })
  @Expose()
  locale?: string;

  @ApiPropertyOptional({ description: 'Timezone', example: 'UTC' })
  @Expose()
  timezone?: string;

  @ApiProperty({
    description: 'Account status',
    example: 'active',
    enum: ['pending', 'active', 'suspended', 'closed'],
  })
  @Expose()
  status: string;

  @ApiProperty({ description: 'Email verification status', example: false })
  @Expose()
  emailVerified: boolean;

  @ApiProperty({ description: 'Phone verification status', example: false })
  @Expose()
  phoneVerified: boolean;

  @ApiProperty({ description: 'MFA enabled', example: false })
  @Expose()
  mfaEnabled: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Last login timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  lastLoginAt?: Date;
}
