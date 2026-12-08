import { IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class MfaEnrollDto {
  @ApiPropertyOptional({
    description: 'Generate recovery codes',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  generateRecoveryCodes?: boolean = true;
}
