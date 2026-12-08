import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class PermissionResponseDto {
  @ApiProperty({ description: 'Permission granted', example: true })
  @Expose()
  granted: boolean;

  @ApiProperty({
    description: 'Permission checked',
    example: 'identity.accounts.suspend',
  })
  @Expose()
  permission: string;

  @ApiPropertyOptional({
    description: 'Reason if denied',
    example: 'Insufficient role',
  })
  @Expose()
  reason?: string;
}
