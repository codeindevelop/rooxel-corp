import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class PasskeyResponseDto {
  @ApiProperty({ description: 'Credential ID', example: 'cred_abc123...' })
  @Expose()
  credentialId: string;

  @ApiProperty({ description: 'Display name', example: "John's iPhone" })
  @Expose()
  displayName: string;

  @ApiProperty({
    description: 'Authenticator attachment',
    example: 'platform',
    enum: ['platform', 'cross-platform'],
  })
  @Expose()
  authenticatorAttachment: string;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  createdAt: Date;

  @ApiPropertyOptional({
    description: 'Last used timestamp',
    example: '2026-01-15T10:30:00.000Z',
  })
  @Expose()
  lastUsedAt?: Date;

  @ApiPropertyOptional({
    description:
      'Public key credential creation options (for registration start)',
    example: {},
  })
  @Expose()
  creationOptions?: unknown;

  @ApiPropertyOptional({
    description:
      'Public key credential request options (for authentication start)',
    example: {},
  })
  @Expose()
  requestOptions?: unknown;

  @ApiPropertyOptional({
    description: 'Message',
    example: 'Passkey registered successfully',
  })
  @Expose()
  message?: string;
}
