import { Identity } from '@prisma/client';

export abstract class IdentityRepository {
  abstract findByEmail(email: string): Promise<Identity | null>;
  abstract findByUsername(username: string): Promise<Identity | null>;
  abstract findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<Identity | null>;
  abstract findById(id: string): Promise<Identity | null>;
  abstract findAll(
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ data: Identity[]; total: number }>;
  abstract create(data: CreateIdentityData): Promise<Identity>;
  abstract update(id: string, data: UpdateIdentityData): Promise<Identity>;
  abstract delete(id: string): Promise<void>;
}

export interface CreateIdentityData {
  email: string;
  username: string;
  displayName: string;
  phoneNumber?: string | null;
  locale?: string;
  timezone?: string;
  status?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  mfaEnabled?: boolean;
}

export interface UpdateIdentityData {
  email?: string | null;
  username?: string | null;
  displayName?: string | null;
  phoneNumber?: string | null;
  locale?: string | null;
  timezone?: string | null;
}
