import { Controller, Get, Param, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GetAccountService } from '../../services/get-account/get-account.service.js';
import { AccountResource } from '../../resources/account/account.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class GetAccountController {
  constructor(private readonly getAccountService: GetAccountService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account found',
    type: AccountResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async findOne(@Param('id') id: string): Promise<AccountResource> {
    const account = await this.getAccountService.execute(id);
    return AccountResourceMapper.toResource(account);
  }
}
