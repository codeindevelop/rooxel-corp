import {
  Controller,
  Get,
  Param,
  Post,
  Body,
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
import { SessionService } from './session.service.js';
import { SessionLifecycleService } from './services/session-lifecycle.service.js';
import { CreateSessionDto } from './dto/create-session.dto.js';
import { RevokeSessionDto } from './dto/revoke-session.dto.js';
import { SessionResponseDto } from './dto/session-response.dto.js';

@ApiTags('Sessions')
@ApiBearerAuth()
@Controller('sessions')
export class SessionController {
  constructor(
    private readonly sessionService: SessionService,
    private readonly sessionLifecycleService: SessionLifecycleService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new session' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Session created',
    type: SessionResponseDto,
  })
  async create(
    @Body() createSessionDto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionService.create(createSessionDto);
  }

  @Get()
  @ApiOperation({ summary: 'List sessions with pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of sessions',
    type: [SessionResponseDto],
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('accountId') accountId?: string,
    @Query('status') status?: string,
  ): Promise<{
    data: SessionResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.sessionService.findAll(page, limit, accountId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session found',
    type: SessionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Session not found',
  })
  async findOne(@Param('id') id: string): Promise<SessionResponseDto> {
    return this.sessionService.findOne(id);
  }

  @Get('account/:accountId')
  @ApiOperation({ summary: 'Get sessions for an account' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of sessions for account',
    type: [SessionResponseDto],
  })
  async findByAccount(
    @Param('accountId') accountId: string,
  ): Promise<SessionResponseDto[]> {
    return this.sessionService.findByAccount(accountId);
  }

  @Patch(':id/revoke')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke a session' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session revoked',
    type: SessionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Session not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Session already revoked',
  })
  async revoke(
    @Param('id') id: string,
    @Body() revokeSessionDto: RevokeSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionLifecycleService.revoke(id, revokeSessionDto);
  }

  @Patch('account/:accountId/revoke-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke all sessions for an account' })
  @ApiResponse({ status: HttpStatus.OK, description: 'All sessions revoked' })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Account not found',
  })
  async revokeAllForAccount(
    @Param('accountId') accountId: string,
  ): Promise<{ revokedCount: number }> {
    return this.sessionLifecycleService.revokeAllForAccount(accountId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete session (admin only)' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Session deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Session not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    return this.sessionService.remove(id);
  }
}
