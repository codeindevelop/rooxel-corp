import {
  Controller,
  Patch,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SuspendAccountRequest } from '../../requests/suspend-account/suspend-account.request.js';
import { SuspendAccountService } from '../../services/suspend-account/suspend-account.service.js';
import { AccountResource } from '../../resources/account/account.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class SuspendAccountController {
  constructor(private readonly suspendAccountService: SuspendAccountService) {}

  @Patch(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account suspended',
    type: AccountResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Account cannot be suspended',
  })
  async suspend(
    @Param('id') id: string,
    @Body() request: SuspendAccountRequest,
  ): Promise<AccountResource> {
    const account = await this.suspendAccountService.execute(id, request);
    return AccountResourceMapper.toResource(account);
  }
}
