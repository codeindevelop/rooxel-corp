import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthorizationService } from './authorization.service.js';
import { CheckPermissionDto } from './dto/check-permission.dto.js';
import { PermissionResponseDto } from './dto/permission-response.dto.js';

@ApiTags('Authorization')
@ApiBearerAuth()
@Controller('authorization')
export class AuthorizationController {
  constructor(private readonly authorizationService: AuthorizationService) {}

  @Post('check')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check if user has permission' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission check result',
    type: PermissionResponseDto,
  })
  async checkPermission(
    @Body() checkPermissionDto: CheckPermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.authorizationService.checkPermission(checkPermissionDto);
  }

  @Get('permissions/:accountId')
  @ApiOperation({ summary: 'Get all permissions for an account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of permissions',
    type: [PermissionResponseDto],
  })
  async getPermissions(
    @Param('accountId') accountId: string,
  ): Promise<PermissionResponseDto[]> {
    return this.authorizationService.getPermissions(accountId);
  }

  @Get('roles/:accountId')
  @ApiOperation({ summary: 'Get roles for an account' })
  @ApiResponse({ status: HttpStatus.OK, description: 'List of roles' })
  async getRoles(@Param('accountId') accountId: string): Promise<string[]> {
    return this.authorizationService.getRoles(accountId);
  }
}
