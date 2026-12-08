import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountStatus } from './account-status.enum.js';

export class CreateAccountDto {
  @ApiProperty({
    description: 'Identity ID this account belongs to',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString()
  identityId: string;

  @ApiPropertyOptional({
    description: 'Account status',
    enum: AccountStatus,
    default: AccountStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(AccountStatus)
  status?: AccountStatus = AccountStatus.PENDING;

  @ApiPropertyOptional({
    description: 'Account type',
    example: 'personal',
    enum: ['personal', 'organization', 'service'],
  })
  @IsOptional()
  @IsString()
  @IsEnum(['personal', 'organization', 'service'])
  type?: string = 'personal';

  @ApiPropertyOptional({ description: 'Given name', example: 'John' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  givenName?: string;

  @ApiPropertyOptional({ description: 'Family name', example: 'Doe' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  familyName?: string;

  @ApiPropertyOptional({ description: 'Middle name', example: 'Michael' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  middleName?: string;

  @ApiPropertyOptional({ description: 'Preferred name', example: 'Johnny' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  preferredName?: string;

  @ApiPropertyOptional({
    description: 'Profile picture URL',
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  @IsString()
  @Matches(/^https?:\/\/.+/, { message: 'Must be a valid URL' })
  avatarUrl?: string;

  @ApiPropertyOptional({
    description: 'Bio',
    example: 'Software engineer at Rooxel',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({
    description: 'Website',
    example: 'https://johndoe.com',
  })
  @IsOptional()
  @IsString()
  @Matches(/^https?:\/\/.+/, { message: 'Must be a valid URL' })
  website?: string;

  @ApiPropertyOptional({ description: 'Company', example: 'Rooxel' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  company?: string;

  @ApiPropertyOptional({
    description: 'Job title',
    example: 'Senior Software Engineer',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  jobTitle?: string;
}
