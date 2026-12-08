import { Injectable } from '@nestjs/common';
import { GetAccountQuery } from '../../queries/get-account/get-account.query.js';

@Injectable()
export class GetAccountService {
  constructor(private readonly getAccountQuery: GetAccountQuery) {}

  async execute(id: string) {
    return this.getAccountQuery.execute(id);
  }
}
