import { Account } from '@prisma/client';

export abstract class AccountRepository {
  abstract findById(id: string): Promise<Account | null>;
  abstract findByIdentityId(identityId: string): Promise<Account | null>;
  abstract findAll(
    page: number,
    limit: number,
    status?: string,
    search?: string,
  ): Promise<{ data: Account[]; total: number }>;
  abstract create(data: CreateAccountData): Promise<Account>;
  abstract update(id: string, data: UpdateAccountData): Promise<Account>;
  abstract updateStatus(id: string, status: string): Promise<Account>;
  abstract delete(id: string): Promise<void>;
}

export interface CreateAccountData {
  identityId: string;
  status?: string;
  type?: string;
  givenName?: string | null;
  familyName?: string | null;
  middleName?: string | null;
  preferredName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  website?: string | null;
  company?: string | null;
  jobTitle?: string | null;
}

export interface UpdateAccountData {
  type?: string | null;
  givenName?: string | null;
  familyName?: string | null;
  middleName?: string | null;
  preferredName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  website?: string | null;
  company?: string | null;
  jobTitle?: string | null;
}
