import { Test, TestingModule } from '@nestjs/testing';
import { UpdateIdentityService } from '../../services/update-identity/update-identity.service.js';
import { IdentityRepository } from '../../repositories/contracts/identity.repository.js';
import { IdentityNotFoundException } from '../../exceptions/identity-not-found.exception.js';
import { IdentityAlreadyExistsException } from '../../exceptions/identity-already-exists.exception.js';

describe('UpdateIdentityService', () => {
  let service: UpdateIdentityService;
  let identityRepository: jest.Mocked<IdentityRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
      findByEmailOrUsername: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateIdentityService,
        {
          provide: IdentityRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<UpdateIdentityService>(UpdateIdentityService);
    identityRepository = module.get(IdentityRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should update identity successfully', async () => {
    const updateData = {
      displayName: 'Updated Name',
    };

    const existingIdentity = {
      id: 'identity-1',
      email: 'test@example.com',
      username: 'testuser',
      displayName: 'Test User',
    };

    const updatedIdentity = {
      ...existingIdentity,
      displayName: 'Updated Name',
    };

    identityRepository.findById.mockResolvedValue(existingIdentity as any);
    identityRepository.findByEmailOrUsername.mockResolvedValue(null);
    identityRepository.update.mockResolvedValue(updatedIdentity as any);

    const result = await service.execute('identity-1', updateData);

    expect(identityRepository.findById).toHaveBeenCalledWith('identity-1');
    expect(identityRepository.update).toHaveBeenCalledWith(
      'identity-1',
      updateData,
    );
    expect(result).toEqual(updatedIdentity);
  });

  it('should throw IdentityNotFoundException when identity not found', async () => {
    identityRepository.findById.mockResolvedValue(null);

    await expect(
      service.execute('identity-1', { displayName: 'New Name' }),
    ).rejects.toThrow(IdentityNotFoundException);
  });

  it('should throw IdentityAlreadyExistsException when email conflicts', async () => {
    const existingIdentity = {
      id: 'identity-1',
      email: 'test@example.com',
      username: 'testuser',
      displayName: 'Test User',
    };

    const conflictingIdentity = {
      id: 'identity-2',
      email: 'other@example.com',
      username: 'otheruser',
      displayName: 'Other User',
    };

    identityRepository.findById.mockResolvedValue(existingIdentity as any);
    identityRepository.findByEmailOrUsername.mockResolvedValue(
      conflictingIdentity as any,
    );

    await expect(
      service.execute('identity-1', { email: 'other@example.com' }),
    ).rejects.toThrow(IdentityAlreadyExistsException);
  });
});
