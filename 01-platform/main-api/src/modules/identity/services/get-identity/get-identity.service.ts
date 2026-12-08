import { Injectable } from '@nestjs/common';
import { GetIdentityQuery } from '../../queries/get-identity/get-identity.query.js';

@Injectable()
export class GetIdentityService {
  constructor(private readonly getIdentityQuery: GetIdentityQuery) {}

  async execute(id: string) {
    return this.getIdentityQuery.execute(id);
  }
}
