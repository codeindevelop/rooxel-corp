import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Put,
  Patch,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AccountService } from './account.service.js';
import { AccountLifecycleService } from './services/account-lifecycle.service.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { UpdateAccountDto } from './dto/update-account.dto.js';
import { SuspendAccountDto } from './dto/suspend-account.dto.js';
import { ReactivateAccountDto } from './dto/reactivate-account.dto.js';
import { CloseAccountDto } from './dto/close-account.dto.js';
import { AccountResponseDto } from './dto/account-response.dto.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class AccountController {
  constructor(
    private readonly accountService: AccountService,
    private readonly accountLifecycleService: AccountLifecycleService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new account' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Account created',
    type: AccountResponseDto,
  })
  async create(
    @Body() createAccountDto: CreateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountService.create(createAccountDto);
  }

  @Get()
  @ApiOperation({ summary: 'List accounts with pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of accounts',
    type: [AccountResponseDto],
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ): Promise<{
    data: AccountResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.accountService.findAll(page, limit, status, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account found',
    type: AccountResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async findOne(@Param('id') id: string): Promise<AccountResponseDto> {
    return this.accountService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update account profile' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account updated',
    type: AccountResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateAccountDto: UpdateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountService.update(id, updateAccountDto);
  }

  @Patch(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account suspended',
    type: AccountResponseDto,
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
    @Body() suspendAccountDto: SuspendAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountLifecycleService.suspend(id, suspendAccountDto);
  }

  @Patch(':id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate suspended account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account reactivated',
    type: AccountResponseDto,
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
    @Body() reactivateAccountDto: ReactivateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountLifecycleService.reactivate(id, reactivateAccountDto);
  }

  @Patch(':id/close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Close account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account closed',
    type: AccountResponseDto,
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
    @Body() closeAccountDto: CloseAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountLifecycleService.close(id, closeAccountDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete account (admin only)' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Account deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    return this.accountService.remove(id);
  }
}
