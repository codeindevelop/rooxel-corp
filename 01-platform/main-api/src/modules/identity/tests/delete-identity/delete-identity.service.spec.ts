import { Test, TestingModule } from '@nestjs/testing';
import { DeleteIdentityService } from '../../services/delete-identity/delete-identity.service.js';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';
import { IdentityNotFoundException } from '../../exceptions/identity-not-found.exception.js';

describe('DeleteIdentityService', () => {
  let service: DeleteIdentityService;
  let identityRepository: jest.Mocked<IdentityRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteIdentityService,
        {
          provide: IdentityRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<DeleteIdentityService>(DeleteIdentityService);
    identityRepository = module.get(IdentityRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delete identity successfully', async () => {
    const existingIdentity = {
      id: 'identity-1',
      email: 'test@example.com',
      username: 'testuser',
      displayName: 'Test User',
    };

    identityRepository.findById.mockResolvedValue(existingIdentity as any);
    identityRepository.delete.mockResolvedValue(undefined);

    await service.execute('identity-1');

    expect(identityRepository.findById).toHaveBeenCalledWith('identity-1');
    expect(identityRepository.delete).toHaveBeenCalledWith('identity-1');
  });

  it('should throw IdentityNotFoundException when identity not found', async () => {
    identityRepository.findById.mockResolvedValue(null);

    await expect(service.execute('identity-1')).rejects.toThrow(
      IdentityNotFoundException,
    );
    expect(identityRepository.delete).not.toHaveBeenCalled();
  });
});
