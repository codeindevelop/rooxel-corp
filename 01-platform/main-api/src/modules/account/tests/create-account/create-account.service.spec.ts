import { Test, TestingModule } from '@nestjs/testing';
import { CreateAccountService } from '../../services/create-account/create-account.service.js';
import { AccountRepository } from '../../repositories/contracts/account.repository.js';
import { IdentityRepository } from '../../../identity/repositories/contracts/identity.repository.js';
import { AccountAlreadyExistsException } from '../../exceptions/account-already-exists.exception.js';
import { IdentityNotFoundException } from '../../../identity/exceptions/identity-not-found.exception.js';

describe('CreateAccountService', () => {
  let service: CreateAccountService;
  let accountRepository: jest.Mocked<AccountRepository>;
  let identityRepository: jest.Mocked<IdentityRepository>;

  beforeEach(async () => {
    const mockAccountRepository = {
      findByIdentityId: jest.fn(),
      create: jest.fn(),
    };

    const mockIdentityRepository = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateAccountService,
        {
          provide: AccountRepository,
          useValue: mockAccountRepository,
        },
        {
          provide: IdentityRepository,
          useValue: mockIdentityRepository,
        },
      ],
    }).compile();

    service = module.get<CreateAccountService>(CreateAccountService);
    accountRepository = module.get(AccountRepository);
    identityRepository = module.get(IdentityRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create an account successfully', async () => {
    const createData = {
      identityId: 'identity-1',
      givenName: 'John',
      familyName: 'Doe',
    };

    const mockIdentity = {
      id: 'identity-1',
      email: 'john@example.com',
    };

    const mockAccount = {
      id: 'account-1',
      ...createData,
      identityId: 'identity-1',
      status: 'pending',
      type: 'personal',
      middleName: null,
      preferredName: null,
      avatarUrl: null,
      bio: null,
      website: null,
      company: null,
      jobTitle: null,
      suspensionReason: null,
      suspendedUntil: null,
      closureReason: null,
      closedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastActivityAt: null,
    };

    identityRepository.findById.mockResolvedValue(mockIdentity as any);
    accountRepository.findByIdentityId.mockResolvedValue(null);
    accountRepository.create.mockResolvedValue(mockAccount);

    const result = await service.execute(createData);

    expect(identityRepository.findById).toHaveBeenCalledWith('identity-1');
    expect(accountRepository.findByIdentityId).toHaveBeenCalledWith(
      'identity-1',
    );
    expect(accountRepository.create).toHaveBeenCalledWith(createData);
    expect(result).toEqual(mockAccount);
  });

  it('should throw IdentityNotFoundException when identity not found', async () => {
    identityRepository.findById.mockResolvedValue(null);

    await expect(
      service.execute({ identityId: 'identity-1', givenName: 'John' }),
    ).rejects.toThrow(IdentityNotFoundException);
  });

  it('should throw AccountAlreadyExistsException when account exists', async () => {
    const mockIdentity = { id: 'identity-1', email: 'john@example.com' };
    const mockAccount = { id: 'account-1', identityId: 'identity-1' };

    identityRepository.findById.mockResolvedValue(mockIdentity as any);
    accountRepository.findByIdentityId.mockResolvedValue(mockAccount as any);

    await expect(
      service.execute({ identityId: 'identity-1', givenName: 'John' }),
    ).rejects.toThrow(AccountAlreadyExistsException);
  });
});
