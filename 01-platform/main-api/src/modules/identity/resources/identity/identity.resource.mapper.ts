import { IdentityResource } from './identity.resource.js';
import { Identity } from '@prisma/client';

export class IdentityResourceMapper {
  static toResource(identity: Identity): IdentityResource {
    return {
      id: identity.id,
      email: identity.email,
      username: identity.username,
      displayName: identity.displayName,
      phoneNumber: identity.phoneNumber ?? undefined,
      locale: identity.locale ?? undefined,
      timezone: identity.timezone ?? undefined,
      status: identity.status,
      emailVerified: identity.emailVerified,
      phoneVerified: identity.phoneVerified,
      mfaEnabled: identity.mfaEnabled,
      createdAt: identity.createdAt,
      updatedAt: identity.updatedAt,
      lastLoginAt: identity.lastLoginAt ?? undefined,
    };
  }

  static toResourceList(identities: Identity[]): IdentityResource[] {
    return identities.map((identity) => this.toResource(identity));
  }
}
