import { Controller, Get, Param, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GetIdentityService } from '../../services/get-identity/get-identity.service.js';
import { IdentityResource } from '../../resources/identity/identity.resource.js';
import { IdentityResourceMapper } from '../../resources/identity/identity.resource.mapper.js';

@ApiTags('Identity')
@ApiBearerAuth()
@Controller('identity')
export class GetIdentityController {
  constructor(private readonly getIdentityService: GetIdentityService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get identity by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity found',
    type: IdentityResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity not found',
  })
  async findOne(@Param('id') id: string): Promise<IdentityResource> {
    const identity = await this.getIdentityService.execute(id);
    return IdentityResourceMapper.toResource(identity);
  }
}
