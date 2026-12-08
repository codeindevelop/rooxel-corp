import { Test, TestingModule } from '@nestjs/testing';
import { GetIdentityService } from '../../services/get-identity/get-identity.service.js';
import { GetIdentityQuery } from '../../queries/get-identity/get-identity.query.js';
import { IdentityNotFoundException } from '../../exceptions/identity-not-found.exception.js';

describe('GetIdentityService', () => {
  let service: GetIdentityService;
  let getIdentityQuery: jest.Mocked<GetIdentityQuery>;

  beforeEach(async () => {
    const mockQuery = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetIdentityService,
        {
          provide: GetIdentityQuery,
          useValue: mockQuery,
        },
      ],
    }).compile();

    service = module.get<GetIdentityService>(GetIdentityService);
    getIdentityQuery = module.get(GetIdentityQuery);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return identity when found', async () => {
    const mockIdentity = {
      id: 'identity-1',
      email: 'test@example.com',
      username: 'testuser',
      displayName: 'Test User',
    };

    getIdentityQuery.execute.mockResolvedValue(mockIdentity as any);

    const result = await service.execute('identity-1');

    expect(getIdentityQuery.execute).toHaveBeenCalledWith('identity-1');
    expect(result).toEqual(mockIdentity);
  });

  it('should throw IdentityNotFoundException when not found', async () => {
    getIdentityQuery.execute.mockRejectedValue(
      new IdentityNotFoundException('identity-1'),
    );

    await expect(service.execute('identity-1')).rejects.toThrow(
      IdentityNotFoundException,
    );
  });
});
