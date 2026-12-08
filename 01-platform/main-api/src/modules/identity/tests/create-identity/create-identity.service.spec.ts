import { Test, TestingModule } from '@nestjs/testing';
import { CreateIdentityService } from '../../services/create-identity/create-identity.service.js';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';
import { IdentityAlreadyExistsException } from '../../exceptions/identity-already-exists.exception.js';

describe('CreateIdentityService', () => {
  let service: CreateIdentityService;
  let identityRepository: jest.Mocked<IdentityRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findByEmailOrUsername: jest.fn(),
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateIdentityService,
        {
          provide: IdentityRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<CreateIdentityService>(CreateIdentityService);
    identityRepository = module.get(IdentityRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create an identity successfully', async () => {
    const createData = {
      email: 'test@example.com',
      username: 'testuser',
      displayName: 'Test User',
    };

    const mockIdentity = {
      id: 'identity-1',
      ...createData,
      phoneNumber: null,
      locale: 'en',
      timezone: 'UTC',
      status: 'pending',
      emailVerified: false,
      phoneVerified: false,
      mfaEnabled: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: null,
    };

    identityRepository.findByEmailOrUsername.mockResolvedValue(null);
    identityRepository.create.mockResolvedValue(mockIdentity);

    const result = await service.execute(createData);

    expect(identityRepository.findByEmailOrUsername).toHaveBeenCalledWith(
      createData.email,
      createData.username,
    );
    expect(identityRepository.create).toHaveBeenCalledWith(createData);
    expect(result).toEqual(mockIdentity);
  });

  it('should throw IdentityAlreadyExistsException when email exists', async () => {
    const createData = {
      email: 'existing@example.com',
      username: 'newuser',
      displayName: 'Test User',
    };

    const existingIdentity = {
      id: 'identity-1',
      email: 'existing@example.com',
      username: 'olduser',
      displayName: 'Existing User',
    };

    identityRepository.findByEmailOrUsername.mockResolvedValue(
      existingIdentity as any,
    );

    await expect(service.execute(createData)).rejects.toThrow(
      IdentityAlreadyExistsException,
    );
    expect(identityRepository.create).not.toHaveBeenCalled();
  });

  it('should throw IdentityAlreadyExistsException when username exists', async () => {
    const createData = {
      email: 'new@example.com',
      username: 'existinguser',
      displayName: 'Test User',
    };

    const existingIdentity = {
      id: 'identity-1',
      email: 'old@example.com',
      username: 'existinguser',
      displayName: 'Existing User',
    };

    identityRepository.findByEmailOrUsername.mockResolvedValue(
      existingIdentity as any,
    );

    await expect(service.execute(createData)).rejects.toThrow(
      IdentityAlreadyExistsException,
    );
    expect(identityRepository.create).not.toHaveBeenCalled();
  });
});
