import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PasskeyAuthenticateDto {
  @ApiPropertyOptional({
    description: 'Username hint for conditional UI',
    example: 'johndoe',
  })
  @IsOptional()
  @IsString()
  username?: string;
}
