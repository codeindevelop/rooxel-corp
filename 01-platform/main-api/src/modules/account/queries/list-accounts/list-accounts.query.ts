import { Injectable } from '@nestjs/common';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';

@Injectable()
export class ListAccountsQuery {
  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(
    page: number = 1,
    limit: number = 20,
    status?: string,
    search?: string,
  ): Promise<{
    data: Awaited<ReturnType<AccountRepository['findAll']>>['data'];
    total: number;
    page: number;
    limit: number;
  }> {
    const { data, total } = await this.accountRepository.findAll(
      page,
      limit,
      status,
      search,
    );

    return {
      data,
      total,
      page,
      limit: Math.min(limit, 100),
    };
  }
}
