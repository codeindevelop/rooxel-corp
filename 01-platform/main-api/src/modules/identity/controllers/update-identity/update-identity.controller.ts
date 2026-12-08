import { Controller, Put, Param, Body, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UpdateIdentityRequest } from '../../requests/update-identity/update-identity.request.js';
import { UpdateIdentityService } from '../../services/update-identity/update-identity.service.js';
import { IdentityResource } from '../../resources/identity/identity.resource.js';
import { IdentityResourceMapper } from '../../resources/identity/identity.resource.mapper.js';

@ApiTags('Identity')
@ApiBearerAuth()
@Controller('identity')
export class UpdateIdentityController {
  constructor(private readonly updateIdentityService: UpdateIdentityService) {}

  @Put(':id')
  @ApiOperation({ summary: 'Update identity' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity updated',
    type: IdentityResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email or username already exists',
  })
  async update(
    @Param('id') id: string,
    @Body() request: UpdateIdentityRequest,
  ): Promise<IdentityResource> {
    const identity = await this.updateIdentityService.execute(id, request);
    return IdentityResourceMapper.toResource(identity);
  }
}
