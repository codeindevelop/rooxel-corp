import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CloseAccountRequest {
  @ApiProperty({
    description: 'Reason for closure',
    example: 'User requested account deletion',
  })
  @IsString()
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional({
    description: 'Additional details',
    example: 'User confirmed via email',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  details?: string;
}
