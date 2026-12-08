import { IsString, IsOptional, MaxLength, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RevokeReason } from './revoke-reason.enum.js';

export class RevokeSessionDto {
  @ApiProperty({
    description: 'Reason for revocation',
    enum: RevokeReason,
    example: RevokeReason.USER_REQUEST,
  })
  @IsEnum(RevokeReason)
  reason: RevokeReason;

  @ApiPropertyOptional({
    description: 'Additional details',
    example: 'User clicked "Sign out everywhere"',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  details?: string;

  @ApiPropertyOptional({ description: 'Revoked by admin', default: false })
  @IsOptional()
  @IsEnum(['true', 'false'])
  revokedByAdmin?: boolean = false;
}
