import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { AccountStatus } from './account-status.enum.js';

export class AccountResponseDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'Identity ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @Expose()
  identityId: string;

  @ApiProperty({
    description: 'Account status',
    enum: AccountStatus,
    example: AccountStatus.ACTIVE,
  })
  @Expose()
  status: AccountStatus;

  @ApiProperty({
    description: 'Account type',
    example: 'personal',
    enum: ['personal', 'organization', 'service'],
  })
  @Expose()
  type: string;

  @ApiPropertyOptional({ description: 'Given name', example: 'John' })
  @Expose()
  givenName?: string;

  @ApiPropertyOptional({ description: 'Family name', example: 'Doe' })
  @Expose()
  familyName?: string;

  @ApiPropertyOptional({ description: 'Middle name', example: 'Michael' })
  @Expose()
  middleName?: string;

  @ApiPropertyOptional({ description: 'Preferred name', example: 'Johnny' })
  @Expose()
  preferredName?: string;

  @ApiPropertyOptional({
    description: 'Full name (computed)',
    example: 'John Michael Doe',
  })
  @Expose()
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Profile picture URL',
    example: 'https://example.com/avatar.jpg',
  })
  @Expose()
  avatarUrl?: string;

  @ApiPropertyOptional({
    description: 'Bio',
    example: 'Software engineer at Rooxel',
  })
  @Expose()
  bio?: string;

  @ApiPropertyOptional({
    description: 'Website',
    example: 'https://johndoe.com',
  })
  @Expose()
  website?: string;

  @ApiPropertyOptional({ description: 'Company', example: 'Rooxel' })
  @Expose()
  company?: string;

  @ApiPropertyOptional({
    description: 'Job title',
    example: 'Senior Software Engineer',
  })
  @Expose()
  jobTitle?: string;

  @ApiPropertyOptional({
    description: 'Suspension reason',
    example: 'Policy violation',
  })
  @Expose()
  suspensionReason?: string;

  @ApiPropertyOptional({
    description: 'Suspension end date',
    example: '2026-12-31T23:59:59.000Z',
  })
  @Expose()
  suspendedUntil?: Date;

  @ApiPropertyOptional({
    description: 'Closure reason',
    example: 'User requested account deletion',
  })
  @Expose()
  closureReason?: string;

  @ApiPropertyOptional({
    description: 'Closed at timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  closedAt?: Date;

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
    description: 'Last activity timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  lastActivityAt?: Date;
}
