import { Injectable } from '@nestjs/common';
import { ListIdentitiesQuery } from '../../queries/list-identities/list-identities.query.js';

@Injectable()
export class ListIdentitiesService {
  constructor(private readonly listIdentitiesQuery: ListIdentitiesQuery) {}

  async execute(page: number = 1, limit: number = 20, search?: string) {
    return this.listIdentitiesQuery.execute(page, limit, search);
  }
}
