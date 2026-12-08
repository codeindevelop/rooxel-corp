import {
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SignInDto {
  @ApiProperty({
    description: 'Email or username',
    example: 'user@example.com',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  identifier: string;

  @ApiProperty({ description: 'Password', example: 'securePassword123' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @ApiPropertyOptional({
    description: 'Remember me (extended session)',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean = false;

  @ApiPropertyOptional({ description: 'MFA code', example: '123456' })
  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(6)
  mfaCode?: string;

  @ApiPropertyOptional({ description: 'Client ID', example: 'client_123' })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({ description: 'Device ID', example: 'device_abc123' })
  @IsOptional()
  @IsString()
  deviceId?: string;
}
