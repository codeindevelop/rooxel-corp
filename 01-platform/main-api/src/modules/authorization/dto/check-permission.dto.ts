import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckPermissionDto {
  @ApiProperty({
    description: 'Account ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString()
  accountId: string;

  @ApiProperty({
    description: 'Permission to check',
    example: 'identity.accounts.suspend',
  })
  @IsString()
  permission: string;

  @ApiPropertyOptional({
    description: 'Resource ID for resource-level permissions',
    example: 'resource_123',
  })
  @IsOptional()
  @IsString()
  resourceId?: string;

  @ApiPropertyOptional({ description: 'Resource type', example: 'account' })
  @IsOptional()
  @IsString()
  resourceType?: string;
}
