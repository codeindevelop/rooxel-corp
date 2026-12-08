import { AccountResource } from './account.resource.js';
import { Account } from '@prisma/client';

export class AccountResourceMapper {
  static toResource(
    account: Account & { identity?: { email: string } },
  ): AccountResource {
    const fullName = [account.givenName, account.middleName, account.familyName]
      .filter(Boolean)
      .join(' ');

    return {
      id: account.id,
      identityId: account.identityId,
      status: account.status as any,
      type: account.type,
      givenName: account.givenName ?? undefined,
      familyName: account.familyName ?? undefined,
      middleName: account.middleName ?? undefined,
      preferredName: account.preferredName ?? undefined,
      fullName: fullName || undefined,
      avatarUrl: account.avatarUrl ?? undefined,
      bio: account.bio ?? undefined,
      website: account.website ?? undefined,
      company: account.company ?? undefined,
      jobTitle: account.jobTitle ?? undefined,
      suspensionReason: account.suspensionReason ?? undefined,
      suspendedUntil: account.suspendedUntil ?? undefined,
      closureReason: account.closureReason ?? undefined,
      closedAt: account.closedAt ?? undefined,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      lastActivityAt: account.lastActivityAt ?? undefined,
    };
  }

  static toResourceList(
    accounts: (Account & { identity?: { email: string } })[],
  ): AccountResource[] {
    return accounts.map((account) => this.toResource(account));
  }
}
