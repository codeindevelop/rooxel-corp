import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class TokenResponseDto {
  @ApiProperty({
    description: 'Access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @Expose()
  accessToken: string;

  @ApiProperty({
    description: 'Refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @Expose()
  refreshToken: string;

  @ApiProperty({ description: 'Token type', example: 'Bearer' })
  @Expose()
  tokenType: string = 'Bearer';

  @ApiProperty({
    description: 'Access token expiration in seconds',
    example: 900,
  })
  @Expose()
  expiresIn: number;

  @ApiProperty({
    description: 'Refresh token expiration in seconds',
    example: 604800,
  })
  @Expose()
  refreshExpiresIn: number;

  @ApiPropertyOptional({
    description: 'ID token (OIDC)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @Expose()
  idToken?: string;

  @ApiPropertyOptional({ description: 'Session ID', example: 'sess_abc123...' })
  @Expose()
  sessionId?: string;
}
