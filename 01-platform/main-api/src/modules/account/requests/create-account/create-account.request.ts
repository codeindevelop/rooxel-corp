import { IsString, IsOptional, MaxLength, IsUUID, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountStatus } from '../../dto/account-status.enum.js';

export class CreateAccountRequest {
  @ApiProperty({
    description: 'Identity ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  identityId: string;

  @ApiPropertyOptional({ description: 'Account status', enum: AccountStatus })
  @IsOptional()
  @IsIn(Object.values(AccountStatus))
  status?: AccountStatus;

  @ApiPropertyOptional({ description: 'Account type', example: 'personal' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  type?: string;

  @ApiPropertyOptional({ description: 'Given name', example: 'John' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  givenName?: string;

  @ApiPropertyOptional({ description: 'Family name', example: 'Doe' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  familyName?: string;

  @ApiPropertyOptional({ description: 'Middle name', example: 'Middle' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  middleName?: string;

  @ApiPropertyOptional({ description: 'Preferred name', example: 'Johnny' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  preferredName?: string;

  @ApiPropertyOptional({
    description: 'Avatar URL',
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;

  @ApiPropertyOptional({ description: 'Bio', example: 'Software engineer' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;

  @ApiPropertyOptional({
    description: 'Website',
    example: 'https://johndoe.com',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  website?: string;

  @ApiPropertyOptional({ description: 'Company', example: 'Acme Inc.' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  company?: string;

  @ApiPropertyOptional({ description: 'Job title', example: 'Senior Engineer' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  jobTitle?: string;
}
