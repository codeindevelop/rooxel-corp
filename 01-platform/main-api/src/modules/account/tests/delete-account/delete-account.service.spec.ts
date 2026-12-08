import { Test, TestingModule } from '@nestjs/testing';
import { DeleteAccountService } from '../../services/delete-account/delete-account.service.js';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';
import { AccountNotFoundException } from '../../exceptions/account-not-found.exception.js';

describe('DeleteAccountService', () => {
  let service: DeleteAccountService;
  let accountRepository: jest.Mocked<AccountRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteAccountService,
        {
          provide: AccountRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<DeleteAccountService>(DeleteAccountService);
    accountRepository = module.get(AccountRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delete account successfully', async () => {
    const existingAccount = {
      id: 'account-1',
      identityId: 'identity-1',
      status: 'active',
      type: 'personal',
    };

    accountRepository.findById.mockResolvedValue(existingAccount as any);
    accountRepository.delete.mockResolvedValue(undefined);

    await service.execute('account-1');

    expect(accountRepository.findById).toHaveBeenCalledWith('account-1');
    expect(accountRepository.delete).toHaveBeenCalledWith('account-1');
  });

  it('should throw AccountNotFoundException when account not found', async () => {
    accountRepository.findById.mockResolvedValue(null);

    await expect(service.execute('account-1')).rejects.toThrow(
      AccountNotFoundException,
    );
    expect(accountRepository.delete).not.toHaveBeenCalled();
  });
});
