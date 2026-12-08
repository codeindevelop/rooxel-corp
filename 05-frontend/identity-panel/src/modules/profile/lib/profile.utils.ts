import type { CurrentUser } from '@/store';
import type { ProfileFormData, UpdateProfilePayload } from '../types/profile.types';

export function normalizeProfileUser(raw: CurrentUser): CurrentUser {
  const firstName = raw.firstName ?? raw.givenName ?? null;
  const lastName = raw.lastName ?? raw.familyName ?? null;
  return {
    ...raw,
    firstName,
    lastName,
    givenName: firstName,
    familyName: lastName,
  };
}

export function mapUserToProfileFormValues(user: CurrentUser | null | undefined): ProfileFormData {
  return {
    displayName: user?.displayName || '',
    firstName: user?.firstName ?? user?.givenName ?? '',
    middleName: user?.middleName ?? '',
    lastName: user?.lastName ?? user?.familyName ?? '',
    preferredName: user?.preferredName ?? '',
    bio: user?.bio ?? '',
    website: user?.website ?? '',
    location: user?.location ?? '',
    company: user?.company ?? '',
    jobTitle: user?.jobTitle ?? '',
    phoneNumber: user?.phoneNumber ?? '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
    gender: user?.gender ?? '',
    pronouns: user?.pronouns ?? '',
    twitter: user?.twitter ?? '',
    linkedin: user?.linkedin ?? '',
    github: user?.github ?? '',
    locale: user?.locale || 'en',
    timezone: user?.timezone || 'UTC',
  };
}

export function mapProfileFormToPayload(data: ProfileFormData): UpdateProfilePayload {
  return {
    displayName: data.displayName.trim(),
    firstName: data.firstName?.trim() ?? '',
    middleName: data.middleName?.trim() ?? '',
    lastName: data.lastName?.trim() ?? '',
    preferredName: data.preferredName?.trim() ?? '',
    bio: data.bio?.trim() ?? '',
    website: data.website?.trim() ?? '',
    location: data.location?.trim() ?? '',
    company: data.company?.trim() ?? '',
    jobTitle: data.jobTitle?.trim() ?? '',
    phoneNumber: data.phoneNumber?.trim() ?? '',
    dateOfBirth: data.dateOfBirth?.trim() || undefined,
    gender: data.gender?.trim() ?? '',
    pronouns: data.pronouns?.trim() ?? '',
    twitter: data.twitter?.trim() ?? '',
    linkedin: data.linkedin?.trim() ?? '',
    github: data.github?.trim() ?? '',
    locale: data.locale || undefined,
    timezone: data.timezone || undefined,
  };
}

export function getProfileInitials(name?: string | null): string {
  if (!name) return 'U';
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  return parts
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
