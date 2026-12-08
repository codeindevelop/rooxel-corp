import { PartialType } from '@nestjs/swagger';
import { CreateIdentityDto } from './create-identity.dto.js';

export class UpdateIdentityDto extends PartialType(CreateIdentityDto) {}
