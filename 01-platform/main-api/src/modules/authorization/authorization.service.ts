import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { CheckPermissionDto } from './dto/check-permission.dto.js';
import { PermissionResponseDto } from './dto/permission-response.dto.js';

@Injectable()
export class AuthorizationService {
  constructor(private readonly prisma: PrismaService) {}

  async checkPermission(
    checkPermissionDto: CheckPermissionDto,
  ): Promise<PermissionResponseDto> {
    // This is a placeholder implementation
    // In a real implementation, this would evaluate the real authorization policy
    // For now, we'll return a mock response

    const { accountId, permission } = checkPermissionDto;

    // Get account to check admin status
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { identity: true },
    });

    if (!account) {
      return {
        granted: false,
        permission,
        reason: 'Account not found',
      };
    }

    // Mock permission check - in reality this would consult the authorization policy
    // For now, admin accounts have all permissions
    const isAdmin =
      account.type === 'organization' ||
      account.identity?.email?.includes('admin');

    return {
      granted: isAdmin,
      permission,
      reason: isAdmin ? undefined : 'Insufficient permissions',
    };
  }

  async getPermissions(accountId: string): Promise<PermissionResponseDto[]> {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { identity: true },
    });

    if (!account) {
      return [];
    }

    const isAdmin =
      account.type === 'organization' ||
      account.identity?.email?.includes('admin');

    const allPermissions = [
      'identity.accounts.read',
      'identity.accounts.create',
      'identity.accounts.update',
      'identity.accounts.suspend',
      'identity.accounts.reactivate',
      'identity.accounts.close',
      'identity.accounts.verify-email',
      'identity.accounts.verify-phone',
      'identity.sessions.read',
      'identity.sessions.revoke',
      'identity.sessions.revoke-all',
      'identity.credentials.read',
      'identity.credentials.reset-password',
      'identity.mfa.read',
      'identity.mfa.enroll',
      'identity.mfa.disable',
      'identity.mfa.recovery-codes',
      'identity.passkeys.read',
      'identity.passkeys.enroll',
      'identity.passkeys.revoke',
      'identity.devices.read',
      'identity.devices.revoke',
      'identity.audit.read',
      'identity.audit.export',
      'identity.security-policies.read',
      'identity.security-policies.manage',
      'identity.oauth-clients.read',
      'identity.oauth-clients.manage',
    ];

    return allPermissions.map((permission) => ({
      granted: isAdmin,
      permission,
      reason: isAdmin ? undefined : 'Insufficient permissions',
    }));
  }

  async getRoles(accountId: string): Promise<string[]> {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { identity: true },
    });

    if (!account) {
      return [];
    }

    const roles = ['user'];
    if (account.type === 'organization') {
      roles.push('organization_admin');
    }
    if (account.identity?.email?.includes('admin')) {
      roles.push('platform_admin');
    }

    return roles;
  }
}
