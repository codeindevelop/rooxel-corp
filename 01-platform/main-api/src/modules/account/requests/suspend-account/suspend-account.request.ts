import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SuspendAccountRequest {
  @ApiProperty({
    description: 'Reason for suspension',
    example: 'Policy violation',
  })
  @IsString()
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional({
    description: 'Suspension end date',
    example: '2026-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsString()
  suspendedUntil?: string;
}
