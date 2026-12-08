import { IsString, IsOptional, MaxLength, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RevokeReason } from '../../session/dto/revoke-reason.enum.js';

export class AdminRevokeSessionDto {
  @ApiProperty({
    description: 'Reason for revocation',
    enum: RevokeReason,
    example: RevokeReason.ADMIN_ACTION,
  })
  @IsEnum(RevokeReason)
  reason: RevokeReason;

  @ApiPropertyOptional({
    description: 'Additional details',
    example: 'Admin revoked session due to security incident',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  details?: string;
}
