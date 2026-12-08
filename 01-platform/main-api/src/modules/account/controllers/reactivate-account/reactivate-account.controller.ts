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
import { ReactivateAccountRequest } from '../../requests/reactivate-account/reactivate-account.request.js';
import { ReactivateAccountService } from '../../services/reactivate-account/reactivate-account.service.js';
import { AccountResource } from '../../resources/account/account.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class ReactivateAccountController {
  constructor(
    private readonly reactivateAccountService: ReactivateAccountService,
  ) {}

  @Patch(':id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate suspended account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account reactivated',
    type: AccountResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Account cannot be reactivated',
  })
  async reactivate(
    @Param('id') id: string,
    @Body() request: ReactivateAccountRequest,
  ): Promise<AccountResource> {
    const account = await this.reactivateAccountService.execute(id, request);
    return AccountResourceMapper.toResource(account);
  }
}
