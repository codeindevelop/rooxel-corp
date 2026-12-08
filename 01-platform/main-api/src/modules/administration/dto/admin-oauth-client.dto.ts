import {
  IsString,
  IsOptional,
  IsArray,
  IsEnum,
  IsUrl,
  MinLength,
  MaxLength,
  IsBoolean,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum GrantType {
  AUTHORIZATION_CODE = 'authorization_code',
  REFRESH_TOKEN = 'refresh_token',
  CLIENT_CREDENTIALS = 'client_credentials',
}

export enum ClientType {
  CONFIDENTIAL = 'confidential',
  PUBLIC = 'public',
}

export class AdminOAuthClientDto {
  @ApiProperty({ description: 'Client name', example: 'Rooxel Web App' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Client description',
    example: 'Main web application for Rooxel platform',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({
    description: 'Client type',
    enum: ClientType,
    example: ClientType.CONFIDENTIAL,
  })
  @IsEnum(ClientType)
  type: ClientType;

  @ApiProperty({
    description: 'Redirect URIs',
    example: ['https://app.rooxel.com/callback'],
  })
  @IsArray()
  @IsUrl({}, { each: true })
  redirectUris: string[];

  @ApiPropertyOptional({
    description: 'Allowed grant types',
    enum: GrantType,
    example: [GrantType.AUTHORIZATION_CODE, GrantType.REFRESH_TOKEN],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(GrantType, { each: true })
  grantTypes?: GrantType[] = [
    GrantType.AUTHORIZATION_CODE,
    GrantType.REFRESH_TOKEN,
  ];

  @ApiPropertyOptional({
    description: 'Allowed scopes',
    example: ['openid', 'profile', 'email'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scopes?: string[] = ['openid', 'profile', 'email'];

  @ApiPropertyOptional({
    description: 'Allowed origins for CORS',
    example: ['https://app.rooxel.com'],
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  allowedOrigins?: string[];

  @ApiPropertyOptional({ description: 'Require PKCE', default: true })
  @IsOptional()
  @IsBoolean()
  requirePkce?: boolean = true;

  @ApiPropertyOptional({
    description: 'Token endpoint auth method',
    example: 'client_secret_basic',
    enum: ['client_secret_basic', 'client_secret_post', 'none'],
  })
  @IsOptional()
  @IsEnum(['client_secret_basic', 'client_secret_post', 'none'])
  tokenEndpointAuthMethod?: string = 'client_secret_basic';

  @ApiPropertyOptional({
    description: 'Access token TTL in seconds',
    default: 3600,
  })
  @IsOptional()
  @IsInt()
  @Min(60)
  @Max(86400)
  accessTokenTtl?: number = 3600;

  @ApiPropertyOptional({
    description: 'Refresh token TTL in seconds',
    default: 2592000,
  })
  @IsOptional()
  @IsInt()
  @Min(3600)
  @Max(31536000)
  refreshTokenTtl?: number = 2592000;
}
