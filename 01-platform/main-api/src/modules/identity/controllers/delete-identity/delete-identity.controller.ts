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
import { DeleteIdentityService } from '../../services/delete-identity/delete-identity.service.js';

@ApiTags('Identity')
@ApiBearerAuth()
@Controller('identity')
export class DeleteIdentityController {
  constructor(private readonly deleteIdentityService: DeleteIdentityService) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete identity' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Identity deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity not found',
  })
  async remove(@Param('id') id: string): Promise<void> {
    await this.deleteIdentityService.execute(id);
  }
}
