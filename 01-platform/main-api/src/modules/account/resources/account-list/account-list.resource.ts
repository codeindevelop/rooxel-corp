import { ApiProperty } from '@nestjs/swagger';
import { AccountResource } from '../account/account.resource.js';

export class AccountListResource {
  @ApiProperty({ type: [AccountResource] })
  data: AccountResource[];

  @ApiProperty({ description: 'Total number of accounts', example: 100 })
  total: number;

  @ApiProperty({ description: 'Current page', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 20 })
  limit: number;
}
