import {
  Controller,
  Delete,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DeleteAccountService } from '../../services/delete-account/delete-account.service.js';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class DeleteAccountController {
  constructor(private readonly deleteAccountService: DeleteAccountService) {}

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
    await this.deleteAccountService.execute(id);
  }
}
