import { PartialType } from '@nestjs/swagger';
import { CreateAccountRequest } from '../create-account/create-account.request.js';

export class UpdateAccountRequest extends PartialType(CreateAccountRequest) {}
