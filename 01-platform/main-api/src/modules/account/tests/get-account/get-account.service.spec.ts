import { Test, TestingModule } from '@nestjs/testing';
import { GetAccountService } from '../../services/get-account/get-account.service.js';
import { GetAccountQuery } from '../../queries/get-account/get-account.query.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';

describe('GetAccountService', () => {
  let service: GetAccountService;
  let getAccountQuery: jest.Mocked<GetAccountQuery>;

  beforeEach(async () => {
    const mockQuery = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetAccountService,
        {
          provide: GetAccountQuery,
          useValue: mockQuery,
        },
      ],
    }).compile();

    service = module.get<GetAccountService>(GetAccountService);
    getAccountQuery = module.get(GetAccountQuery);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return account when found', async () => {
    const mockAccount = {
      id: 'account-1',
      identityId: 'identity-1',
      status: 'active',
      type: 'personal',
    };

    getAccountQuery.execute.mockResolvedValue(mockAccount as any);

    const result = await service.execute('account-1');

    expect(getAccountQuery.execute).toHaveBeenCalledWith('account-1');
    expect(result).toEqual(mockAccount);
  });

  it('should throw AccountNotFoundException when not found', async () => {
    getAccountQuery.execute.mockRejectedValue(
      new AccountNotFoundException('account-1'),
    );

    await expect(service.execute('account-1')).rejects.toThrow(
      AccountNotFoundException,
    );
  });
});
