import { Test, TestingModule } from '@nestjs/testing';
import { UpdateAccountService } from '../../services/update-account/update-account.service.js';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';

describe('UpdateAccountService', () => {
  let service: UpdateAccountService;
  let accountRepository: jest.Mocked<AccountRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateAccountService,
        {
          provide: AccountRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UpdateAccountService>(UpdateAccountService);
    accountRepository = module.get(AccountRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should update account successfully', async () => {
    const updateData = {
      givenName: 'Jane',
      familyName: 'Smith',
    };

    const existingAccount = {
      id: 'account-1',
      identityId: 'identity-1',
      status: 'active',
      type: 'personal',
      givenName: 'John',
      familyName: 'Doe',
    };

    const updatedAccount = {
      ...existingAccount,
      givenName: 'Jane',
      familyName: 'Smith',
    };

    accountRepository.findById.mockResolvedValue(existingAccount as any);
    accountRepository.update.mockResolvedValue(updatedAccount as any);

    const result = await service.execute('account-1', updateData);

    expect(accountRepository.findById).toHaveBeenCalledWith('account-1');
    expect(accountRepository.update).toHaveBeenCalledWith(
      'account-1',
      updateData,
    );
    expect(result).toEqual(updatedAccount);
  });

  it('should throw AccountNotFoundException when account not found', async () => {
    accountRepository.findById.mockResolvedValue(null);

    await expect(
      service.execute('account-1', { givenName: 'Jane' }),
    ).rejects.toThrow(AccountNotFoundException);
  });
});
