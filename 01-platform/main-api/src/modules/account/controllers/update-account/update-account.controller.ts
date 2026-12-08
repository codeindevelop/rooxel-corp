import { Controller, Put, Param, Body, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UpdateAccountRequest } from '../../requests/update-account/update-account.request.js';
import { UpdateAccountService } from '../../services/update-account/update-account.service.js';
import { AccountResource } from '../../resources/account/account.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class UpdateAccountController {
  constructor(private readonly updateAccountService: UpdateAccountService) {}

  @Put(':id')
  @ApiOperation({ summary: 'Update account profile' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account updated',
    type: AccountResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async update(
    @Param('id') id: string,
    @Body() request: UpdateAccountRequest,
  ): Promise<AccountResource> {
    const account = await this.updateAccountService.execute(id, request);
    return AccountResourceMapper.toResource(account);
  }
}
