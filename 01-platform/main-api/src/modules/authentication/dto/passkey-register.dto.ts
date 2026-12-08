import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsBoolean,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PasskeyRegisterDto {
  @ApiProperty({
    description: 'Display name for the passkey',
    example: "John's iPhone",
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  displayName: string;

  @ApiPropertyOptional({
    description: 'Authenticator attachment preference',
    enum: ['platform', 'cross-platform'],
    default: 'platform',
  })
  @IsOptional()
  @IsString()
  @IsIn(['platform', 'cross-platform'])
  authenticatorAttachment?: string = 'platform';

  @ApiPropertyOptional({ description: 'Require resident key', default: true })
  @IsOptional()
  @IsBoolean()
  requireResidentKey?: boolean = true;
}
