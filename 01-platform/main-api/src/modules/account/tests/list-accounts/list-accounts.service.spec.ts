import { Test, TestingModule } from '@nestjs/testing';
import { ListAccountsService } from '../../services/list-accounts/list-accounts.service.js';
import { ListAccountsQuery } from '../../queries/list-accounts/list-accounts.query.js';

describe('ListAccountsService', () => {
  let service: ListAccountsService;
  let listAccountsQuery: jest.Mocked<ListAccountsQuery>;

  beforeEach(async () => {
    const mockQuery = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListAccountsService,
        {
          provide: ListAccountsQuery,
          useValue: mockQuery,
        },
      ],
    }).compile();

    service = module.get<ListAccountsService>(ListAccountsService);
    listAccountsQuery = module.get(ListAccountsQuery);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return paginated accounts', async () => {
    const mockResult = {
      data: [
        {
          id: 'account-1',
          identityId: 'identity-1',
          status: 'active',
          type: 'personal',
        },
        {
          id: 'account-2',
          identityId: 'identity-2',
          status: 'active',
          type: 'personal',
        },
      ],
      total: 2,
      page: 1,
      limit: 20,
    };

    listAccountsQuery.execute.mockResolvedValue(mockResult);

    const result = await service.execute(1, 20, undefined, undefined);

    expect(listAccountsQuery.execute).toHaveBeenCalledWith(
      1,
      20,
      undefined,
      undefined,
    );
    expect(result).toEqual(mockResult);
  });

  it('should pass status and search parameters to query', async () => {
    const mockResult = {
      data: [],
      total: 0,
      page: 1,
      limit: 20,
    };

    listAccountsQuery.execute.mockResolvedValue(mockResult);

    await service.execute(1, 20, 'active', 'search-term');

    expect(listAccountsQuery.execute).toHaveBeenCalledWith(
      1,
      20,
      'active',
      'search-term',
    );
  });
});
