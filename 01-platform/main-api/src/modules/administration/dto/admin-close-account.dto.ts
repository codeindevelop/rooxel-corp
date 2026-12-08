import {
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AdminCloseAccountDto {
  @ApiProperty({
    description: 'Reason for closure',
    example: 'User requested account deletion',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional({
    description: 'Additional details',
    example: 'User requested via GDPR article 17',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  details?: string;

  @ApiPropertyOptional({
    description: 'Delete all data immediately (GDPR)',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  deleteData?: boolean = false;

  @ApiPropertyOptional({
    description: 'Confirmation token',
    example: 'CONFIRM_DELETE_12345',
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(100)
  confirmationToken?: string;
}
