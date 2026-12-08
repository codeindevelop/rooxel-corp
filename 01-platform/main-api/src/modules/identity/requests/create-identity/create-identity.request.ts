import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIdentityRequest {
  @ApiProperty({ description: 'Email address', example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Username', example: 'johndoe' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message:
      'Username can only contain letters, numbers, underscores and hyphens',
  })
  username: string;

  @ApiProperty({ description: 'Display name', example: 'John Doe' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  displayName: string;

  @ApiPropertyOptional({
    description: 'Phone number in E.164 format',
    example: '+15551234567',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/, { message: 'Phone must be in E.164 format' })
  phoneNumber?: string;

  @ApiPropertyOptional({ description: 'Preferred language', example: 'en' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(5)
  locale?: string;

  @ApiPropertyOptional({ description: 'Timezone', example: 'UTC' })
  @IsOptional()
  @IsString()
  timezone?: string;
}
