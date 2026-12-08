import { IsEmail, IsString, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ description: 'Email address', example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: 'Redirect URL after reset',
    example: 'https://app.example.com/reset-password',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  redirectUrl?: string;
}
