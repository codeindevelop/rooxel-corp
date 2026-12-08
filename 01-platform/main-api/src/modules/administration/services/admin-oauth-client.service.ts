import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import {
  AdminOAuthClientDto,
  GrantType,
  ClientType,
} from '../dto/admin-oauth-client.dto.js';
import { randomBytes } from 'crypto';

@Injectable()
export class AdminOAuthClientService {
  private readonly logger = new Logger(AdminOAuthClientService.name);

  constructor(private readonly prisma: PrismaService) {}

  async listClients(
    page: number = 1,
    limit: number = 20,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100);

    const [clients, total] = await Promise.all([
      this.prisma.oAuthClient.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.oAuthClient.count(),
    ]);

    // Mask secrets in response
    const maskedClients = clients.map((client) => ({
      ...client,
      clientSecret: client.clientSecret ? '***MASKED***' : null,
    }));

    return {
      data: maskedClients,
      total,
      page,
      limit: take,
    };
  }

  async getClient(id: string): Promise<unknown> {
    const client = await this.prisma.oAuthClient.findUnique({
      where: { id },
    });

    if (!client) {
      throw new NotFoundException('OAuth client not found');
    }

    // Mask secret
    return {
      ...client,
      clientSecret: client.clientSecret ? '***MASKED***' : null,
    };
  }

  async createClient(clientDto: AdminOAuthClientDto): Promise<unknown> {
    // Generate client ID and secret
    const clientId = `client_${randomBytes(16).toString('hex')}`;
    const clientSecret =
      clientDto.type === ClientType.CONFIDENTIAL
        ? `secret_${randomBytes(32).toString('base64url')}`
        : null;

    const client = await this.prisma.oAuthClient.create({
      data: {
        clientId,
        clientSecret,
        name: clientDto.name,
        description: clientDto.description,
        type: clientDto.type,
        redirectUris: clientDto.redirectUris,
        grantTypes: clientDto.grantTypes ?? [
          GrantType.AUTHORIZATION_CODE,
          GrantType.REFRESH_TOKEN,
        ],
        scopes: clientDto.scopes ?? ['openid', 'profile', 'email'],
        allowedOrigins:
          clientDto.allowedOrigins
            ?.map((origin) => origin.trim())
            .filter((origin) => origin.length > 0)
            .join(',') ?? undefined,
        requirePkce: clientDto.requirePkce ?? true,
        tokenEndpointAuthMethod:
          clientDto.tokenEndpointAuthMethod ?? 'client_secret_basic',
        accessTokenTtl: clientDto.accessTokenTtl ?? 3600,
        refreshTokenTtl: clientDto.refreshTokenTtl ?? 2592000,
      },
    });

    this.logger.log(`OAuth client created: ${clientId}`);

    // Return with secret (only time it's shown)
    return {
      ...client,
      clientSecret,
    };
  }

  async updateClient(
    id: string,
    clientDto: AdminOAuthClientDto,
  ): Promise<unknown> {
    const existingClient = await this.prisma.oAuthClient.findUnique({
      where: { id },
    });

    if (!existingClient) {
      throw new NotFoundException('OAuth client not found');
    }

    const client = await this.prisma.oAuthClient.update({
      where: { id },
      data: {
        name: clientDto.name,
        description: clientDto.description,
        type: clientDto.type,
        redirectUris: clientDto.redirectUris,
        grantTypes: clientDto.grantTypes ?? [
          GrantType.AUTHORIZATION_CODE,
          GrantType.REFRESH_TOKEN,
        ],
        scopes: clientDto.scopes ?? ['openid', 'profile', 'email'],
        allowedOrigins:
          clientDto.allowedOrigins
            ?.map((origin) => origin.trim())
            .filter((origin) => origin.length > 0)
            .join(',') ?? undefined,
        requirePkce: clientDto.requirePkce ?? true,
        tokenEndpointAuthMethod:
          clientDto.tokenEndpointAuthMethod ?? 'client_secret_basic',
        accessTokenTtl: clientDto.accessTokenTtl ?? 3600,
        refreshTokenTtl: clientDto.refreshTokenTtl ?? 2592000,
      },
    });

    this.logger.log(`OAuth client updated: ${client.clientId}`);

    return {
      ...client,
      clientSecret: '***MASKED***',
    };
  }

  async rotateSecret(id: string): Promise<{ clientSecret: string }> {
    const client = await this.prisma.oAuthClient.findUnique({
      where: { id },
    });

    if (!client) {
      throw new NotFoundException('OAuth client not found');
    }

    if (client.type === ClientType.PUBLIC) {
      throw new ConflictException('Cannot rotate secret for public client');
    }

    const newSecret = `secret_${randomBytes(32).toString('base64url')}`;

    await this.prisma.oAuthClient.update({
      where: { id },
      data: { clientSecret: newSecret },
    });

    this.logger.log(`OAuth client secret rotated: ${client.clientId}`);

    return { clientSecret: newSecret };
  }

  async deleteClient(id: string): Promise<void> {
    const client = await this.prisma.oAuthClient.findUnique({
      where: { id },
    });

    if (!client) {
      throw new NotFoundException('OAuth client not found');
    }

    await this.prisma.oAuthClient.delete({
      where: { id },
    });

    this.logger.log(`OAuth client deleted: ${client.clientId}`);
  }
}
