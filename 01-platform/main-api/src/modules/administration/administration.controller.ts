import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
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
import { AdministrationService } from './administration.service.js';
import { AdminAccountService } from './services/admin-account.service.js';
import { AdminSessionService } from './services/admin-session.service.js';
import { AdminAuditService } from './services/admin-audit.service.js';
import { AdminOAuthClientService } from './services/admin-oauth-client.service.js';
import { AdminSuspendAccountDto } from './dto/admin-suspend-account.dto.js';
import { AdminReactivateAccountDto } from './dto/admin-reactivate-account.dto.js';
import { AdminCloseAccountDto } from './dto/admin-close-account.dto.js';
import { AdminRevokeSessionDto } from './dto/admin-revoke-session.dto.js';
import { AdminAuditQueryDto } from './dto/admin-audit-query.dto.js';
import { AdminOAuthClientDto } from './dto/admin-oauth-client.dto.js';
import { AccountResponseDto } from '../account/dto/account-response.dto.js';
import { SessionResponseDto } from '../session/dto/session-response.dto.js';

@ApiTags('Administration')
@ApiBearerAuth()
@Controller('admin')
export class AdministrationController {
  constructor(
    private readonly adminService: AdministrationService,
    private readonly adminAccountService: AdminAccountService,
    private readonly adminSessionService: AdminSessionService,
    private readonly adminAuditService: AdminAuditService,
    private readonly adminOAuthClientService: AdminOAuthClientService,
  ) {}

  // Account management
  @Get('accounts')
  @ApiOperation({ summary: 'List accounts (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of accounts',
    type: [AccountResponseDto],
  })
  async listAccounts(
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
    return this.adminAccountService.listAccounts(page, limit, status, search);
  }

  @Get('accounts/:id')
  @ApiOperation({ summary: 'Get account details (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account details',
    type: AccountResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async getAccount(@Param('id') id: string): Promise<AccountResponseDto> {
    return this.adminAccountService.getAccount(id);
  }

  @Patch('accounts/:id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend account (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account suspended',
    type: AccountResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async suspendAccount(
    @Param('id') id: string,
    @Body() suspendAccountDto: AdminSuspendAccountDto,
  ): Promise<AccountResponseDto> {
    return this.adminAccountService.suspendAccount(id, suspendAccountDto);
  }

  @Patch('accounts/:id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate account (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account reactivated',
    type: AccountResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async reactivateAccount(
    @Param('id') id: string,
    @Body() reactivateAccountDto: AdminReactivateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.adminAccountService.reactivateAccount(id, reactivateAccountDto);
  }

  @Patch('accounts/:id/close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Close account (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Account closed',
    type: AccountResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async closeAccount(
    @Param('id') id: string,
    @Body() closeAccountDto: AdminCloseAccountDto,
  ): Promise<AccountResponseDto> {
    return this.adminAccountService.closeAccount(id, closeAccountDto);
  }

  @Post('accounts/:id/password-reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin password reset' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Password reset initiated',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async adminPasswordReset(
    @Param('id') id: string,
  ): Promise<{ success: boolean; temporaryPassword?: string }> {
    return this.adminAccountService.adminPasswordReset(id);
  }

  // Session management
  @Get('accounts/:accountId/sessions')
  @ApiOperation({ summary: 'List sessions for account (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of sessions',
    type: [SessionResponseDto],
  })
  async listAccountSessions(
    @Param('accountId') accountId: string,
  ): Promise<SessionResponseDto[]> {
    return this.adminSessionService.listAccountSessions(accountId);
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke session (admin)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session revoked',
    type: SessionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Session not found',
  })
  async revokeSession(
    @Param('id') id: string,
    @Body() revokeSessionDto: AdminRevokeSessionDto,
  ): Promise<SessionResponseDto> {
    return this.adminSessionService.revokeSession(id, revokeSessionDto);
  }

  @Delete('accounts/:accountId/sessions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke all sessions for account (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'All sessions revoked' })
  async revokeAllAccountSessions(
    @Param('accountId') accountId: string,
  ): Promise<{ revokedCount: number }> {
    return this.adminSessionService.revokeAllAccountSessions(accountId);
  }

  // Audit logs
  @Get('audit')
  @ApiOperation({ summary: 'Query audit logs (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Audit logs' })
  async queryAuditLogs(
    @Query() query: AdminAuditQueryDto,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    return this.adminAuditService.queryAuditLogs(query);
  }

  @Get('audit/export')
  @ApiOperation({ summary: 'Export audit logs (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Audit logs exported' })
  async exportAuditLogs(
    @Query() query: AdminAuditQueryDto,
  ): Promise<{ downloadUrl: string }> {
    return this.adminAuditService.exportAuditLogs(query);
  }

  // OAuth Client management
  @Get('oauth-clients')
  @ApiOperation({ summary: 'List OAuth clients (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'List of OAuth clients' })
  async listOAuthClients(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    return this.adminOAuthClientService.listClients(page, limit);
  }

  @Get('oauth-clients/:id')
  @ApiOperation({ summary: 'Get OAuth client details (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'OAuth client details' })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found',
  })
  async getOAuthClient(@Param('id') id: string): Promise<unknown> {
    return this.adminOAuthClientService.getClient(id);
  }

  @Post('oauth-clients')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create OAuth client (admin)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'OAuth client created',
  })
  async createOAuthClient(
    @Body() oauthClientDto: AdminOAuthClientDto,
  ): Promise<unknown> {
    return this.adminOAuthClientService.createClient(oauthClientDto);
  }

  @Patch('oauth-clients/:id')
  @ApiOperation({ summary: 'Update OAuth client (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'OAuth client updated' })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found',
  })
  async updateOAuthClient(
    @Param('id') id: string,
    @Body() oauthClientDto: AdminOAuthClientDto,
  ): Promise<unknown> {
    return this.adminOAuthClientService.updateClient(id, oauthClientDto);
  }

  @Post('oauth-clients/:id/rotate-secret')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate OAuth client secret (admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Client secret rotated' })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found',
  })
  async rotateClientSecret(
    @Param('id') id: string,
  ): Promise<{ clientSecret: string }> {
    return this.adminOAuthClientService.rotateSecret(id);
  }

  @Delete('oauth-clients/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete OAuth client (admin)' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'OAuth client deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found',
  })
  async deleteOAuthClient(@Param('id') id: string): Promise<void> {
    return this.adminOAuthClientService.deleteClient(id);
  }
}
