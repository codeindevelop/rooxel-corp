import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReactivateAccountDto {
  @ApiProperty({
    description: 'Reason for reactivation',
    example: 'Issue resolved',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional({
    description: 'Additional details',
    example: 'User appealed and violation was overturned',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  details?: string;
}
