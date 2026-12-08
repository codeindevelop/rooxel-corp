import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class MfaResponseDto {
  @ApiProperty({ description: 'MFA enabled/verified', example: true })
  @Expose()
  success: boolean;

  @ApiPropertyOptional({
    description: 'TOTP secret (only on enrollment)',
    example: 'JBSWY3DPEHPK3PXP',
  })
  @Expose()
  secret?: string;

  @ApiPropertyOptional({
    description: 'QR code URL (only on enrollment)',
    example: 'data:image/png;base64,...',
  })
  @Expose()
  qrCodeUrl?: string;

  @ApiPropertyOptional({
    description: 'Manual entry key (only on enrollment)',
    example: 'JBSWY3DPEHPK3PXP',
  })
  @Expose()
  manualEntryKey?: string;

  @ApiPropertyOptional({
    description: 'Recovery codes (only on enrollment)',
    example: ['ABC123', 'DEF456', 'GHI789'],
  })
  @Expose()
  recoveryCodes?: string[];

  @ApiPropertyOptional({
    description: 'Remaining recovery codes count',
    example: 8,
  })
  @Expose()
  recoveryCodesRemaining?: number;

  @ApiPropertyOptional({
    description: 'Message',
    example: 'MFA verified successfully',
  })
  @Expose()
  message?: string;
}
