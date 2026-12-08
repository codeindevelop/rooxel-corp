import { IsString, MaxLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum DeviceRevokeReason {
  USER_REQUEST = 'user_request',
  ADMIN_ACTION = 'admin_action',
  SECURITY_EVENT = 'security_event',
  LOST_STOLEN = 'lost_stolen',
  COMPROMISED = 'compromised',
}

export class DeviceRevokeDto {
  @ApiProperty({
    description: 'Reason for revocation',
    enum: DeviceRevokeReason,
    example: DeviceRevokeReason.USER_REQUEST,
  })
  @IsEnum(DeviceRevokeReason)
  reason: DeviceRevokeReason;

  @ApiPropertyOptional({
    description: 'Additional details',
    example: 'User reported device lost',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  details?: string;
}
