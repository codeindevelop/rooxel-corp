import { Test, TestingModule } from '@nestjs/testing';
import { ListIdentitiesService } from '../../services/list-identities/list-identities.service.js';
import { ListIdentitiesQuery } from '../../queries/list-identities/list-identities.query.js';

describe('ListIdentitiesService', () => {
  let service: ListIdentitiesService;
  let listIdentitiesQuery: jest.Mocked<ListIdentitiesQuery>;

  beforeEach(async () => {
    const mockQuery = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListIdentitiesService,
        {
          provide: ListIdentitiesQuery,
          useValue: mockQuery,
        },
      ],
    }).compile();

    service = module.get<ListIdentitiesService>(ListIdentitiesService);
    listIdentitiesQuery = module.get(ListIdentitiesQuery);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return paginated identities', async () => {
    const mockResult = {
      data: [
        {
          id: 'identity-1',
          email: 'test1@example.com',
          username: 'test1',
          displayName: 'Test 1',
        },
        {
          id: 'identity-2',
          email: 'test2@example.com',
          username: 'test2',
          displayName: 'Test 2',
        },
      ],
      total: 2,
      page: 1,
      limit: 20,
    };

    listIdentitiesQuery.execute.mockResolvedValue(mockResult);

    const result = await service.execute(1, 20, undefined);

    expect(listIdentitiesQuery.execute).toHaveBeenCalledWith(1, 20, undefined);
    expect(result).toEqual(mockResult);
  });

  it('should pass search parameter to query', async () => {
    const mockResult = {
      data: [],
      total: 0,
      page: 1,
      limit: 20,
    };

    listIdentitiesQuery.execute.mockResolvedValue(mockResult);

    await service.execute(1, 20, 'search-term');

    expect(listIdentitiesQuery.execute).toHaveBeenCalledWith(
      1,
      20,
      'search-term',
    );
  });
});
