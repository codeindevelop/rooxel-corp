import { Injectable } from '@nestjs/common';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';

@Injectable()
export class ListIdentitiesQuery {
  constructor(private readonly identityRepository: IdentityRepository) {}

  async execute(
    page: number = 1,
    limit: number = 20,
    search?: string,
  ): Promise<{
    data: Awaited<ReturnType<IdentityRepository['findAll']>>['data'];
    total: number;
    page: number;
    limit: number;
  }> {
    const { data, total } = await this.identityRepository.findAll(
      page,
      limit,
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
