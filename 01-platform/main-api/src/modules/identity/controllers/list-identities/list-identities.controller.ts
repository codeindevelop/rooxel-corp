import { Controller, Get, Query, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ListIdentitiesService } from '../../services/list-identities/list-identities.service.js';
import { IdentityListResource } from '../../resources/identity-list/identity-list.resource.js';
import { IdentityResourceMapper } from '../../resources/identity/identity.resource.mapper.js';

@ApiTags('Identity')
@ApiBearerAuth()
@Controller('identity')
export class ListIdentitiesController {
  constructor(private readonly listIdentitiesService: ListIdentitiesService) {}

  @Get()
  @ApiOperation({ summary: 'List identities with pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of identities',
    type: IdentityListResource,
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search?: string,
  ): Promise<IdentityListResource> {
    const result = await this.listIdentitiesService.execute(
      page,
      limit,
      search,
    );

    return {
      data: IdentityResourceMapper.toResourceList(result.data),
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }
}
