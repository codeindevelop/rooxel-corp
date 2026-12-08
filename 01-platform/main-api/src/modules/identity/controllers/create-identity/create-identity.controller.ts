import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateIdentityRequest } from '../../requests/create-identity/create-identity.request.js';
import { CreateIdentityService } from '../../services/create-identity/create-identity.service.js';
import { IdentityResource } from '../../resources/identity/identity.resource.js';
import { IdentityResourceMapper } from '../../resources/identity/identity.resource.mapper.js';

@ApiTags('Identity')
@ApiBearerAuth()
@Controller('identity')
export class CreateIdentityController {
  constructor(private readonly createIdentityService: CreateIdentityService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new identity' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Identity created',
    type: IdentityResource,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email or username already exists',
  })
  async create(
    @Body() request: CreateIdentityRequest,
  ): Promise<IdentityResource> {
    const identity = await this.createIdentityService.execute(request);
    return IdentityResourceMapper.toResource(identity);
  }
}
