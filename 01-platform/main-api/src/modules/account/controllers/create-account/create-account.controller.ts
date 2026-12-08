import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateAccountRequest } from '../../requests/create-account/create-account.request.js';
import { CreateAccountService } from '../../services/create-account/create-account.service.js';
import { AccountResource } from '../../resources/account/account.resource.js';
import { AccountResourceMapper } from '../../resources/account/account.resource.mapper.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class CreateAccountController {
  constructor(private readonly createAccountService: CreateAccountService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new account' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Account created',
    type: AccountResource,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Account already exists for this identity',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity not found',
  })
  async create(
    @Body() request: CreateAccountRequest,
  ): Promise<AccountResource> {
    const account = await this.createAccountService.execute(request);
    return AccountResourceMapper.toResource(account);
  }
}
