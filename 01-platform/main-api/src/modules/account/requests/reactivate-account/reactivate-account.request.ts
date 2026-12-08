import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ReactivateAccountRequest {
  @ApiPropertyOptional({
    description: 'Reason for reactivation',
    example: 'Appeal approved',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
