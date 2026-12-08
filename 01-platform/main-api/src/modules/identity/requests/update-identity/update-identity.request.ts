import { PartialType } from '@nestjs/swagger';
import { CreateIdentityRequest } from '../create-identity/create-identity.request.js';

export class UpdateIdentityRequest extends PartialType(CreateIdentityRequest) {}
