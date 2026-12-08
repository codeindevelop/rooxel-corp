import { ApiProperty } from '@nestjs/swagger';
import { IdentityResource } from '../identity/identity.resource.js';

export class IdentityListResource {
  @ApiProperty({ type: [IdentityResource] })
  data: IdentityResource[];

  @ApiProperty({ description: 'Total number of identities', example: 100 })
  total: number;

  @ApiProperty({ description: 'Current page', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 20 })
  limit: number;
}
