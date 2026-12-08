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
import { CloseAccountRequest } from '../../requests/close-account/close-account.request.js';
import { CloseAccountService } from '../../services/close-account/close-account.service.js';
import { AccountResource } from '../../resources/account/account.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class CloseAccountController {
  constructor(private readonly closeAccountService: CloseAccountService) {}

  @Patch(':id/close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Close account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account closed',
    type: AccountResource,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Account cannot be closed',
  })
  async close(
    @Param('id') id: string,
    @Body() request: CloseAccountRequest,
  ): Promise<AccountResource> {
    const account = await this.closeAccountService.execute(id, request);
    return AccountResourceMapper.toResource(account);
  }
}
