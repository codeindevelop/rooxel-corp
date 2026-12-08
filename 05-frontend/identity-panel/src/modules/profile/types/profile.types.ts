import { z } from 'zod';

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'profile.validation.displayNameRequired')
    .max(100, 'profile.validation.maxLength100'),
  firstName: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  middleName: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  lastName: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  preferredName: z.string().trim().max(60, 'profile.validation.maxLength50').optional(),
  bio: z.string().trim().max(500, 'profile.validation.bioMaxLength').optional(),
  website: z
    .string()
    .trim()
    .url('validation.url')
    .optional()
    .or(z.literal('')),
  location: z.string().trim().max(100, 'profile.validation.maxLength100').optional(),
  company: z.string().trim().max(100, 'profile.validation.maxLength100').optional(),
  jobTitle: z.string().trim().max(100, 'profile.validation.maxLength100').optional(),
  phoneNumber: z.string().trim().max(30, 'profile.validation.maxLength30').optional(),
  dateOfBirth: z.string().trim().optional(),
  gender: z.string().trim().max(40, 'profile.validation.maxLength50').optional(),
  pronouns: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  twitter: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  linkedin: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  github: z.string().trim().max(50, 'profile.validation.maxLength50').optional(),
  locale: z.string().trim().optional(),
  timezone: z.string().trim().optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export interface UpdateProfilePayload {
  displayName?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  preferredName?: string;
  bio?: string;
  website?: string;
  location?: string;
  company?: string;
  jobTitle?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  pronouns?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  locale?: string;
  timezone?: string;
}

export interface AvatarUploadResult {
  avatarUrl: string | null;
}

export type ProfileTab = 'personal' | 'contact' | 'social' | 'preferences';
