import { Injectable } from '@nestjs/common';
import { ListAccountsQuery } from '../../queries/list-accounts/list-accounts.query.js';

@Injectable()
export class ListAccountsService {
  constructor(private readonly listAccountsQuery: ListAccountsQuery) {}

  async execute(
    page: number = 1,
    limit: number = 20,
    status?: string,
    search?: string,
  ) {
    return this.listAccountsQuery.execute(page, limit, status, search);
  }
}
