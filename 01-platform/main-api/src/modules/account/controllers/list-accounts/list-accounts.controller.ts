import { Controller, Get, Query, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ListAccountsService } from '../../services/list-accounts/list-accounts.service.js';
import { AccountListResource } from '../../resources/account-list/account-list.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class ListAccountsController {
  constructor(private readonly listAccountsService: ListAccountsService) {}

  @Get()
  @ApiOperation({ summary: 'List accounts with pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of accounts',
    type: AccountListResource,
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ): Promise<AccountListResource> {
    const result = await this.listAccountsService.execute(
      page,
      limit,
      status,
      search,
    );

    return {
      data: AccountResourceMapper.toResourceList(result.data),
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }
}
