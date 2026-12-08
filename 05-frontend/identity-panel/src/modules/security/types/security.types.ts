import { z } from 'zod';

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'validation.required'),
    newPassword: z
      .string()
      .min(8, 'auth.passwordMinLength')
      .max(128, 'auth.passwordMaxLength')
      .refine((value) => /[a-z]/.test(value), 'auth.validation.passwordLowercase')
      .refine((value) => /[A-Z]/.test(value), 'auth.validation.passwordUppercase')
      .refine((value) => /\d/.test(value), 'auth.validation.passwordNumber')
      .refine((value) => /[^A-Za-z0-9]/.test(value), 'auth.validation.passwordSymbol'),
    confirmPassword: z.string().min(1, 'validation.required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'auth.passwordMismatch',
    path: ['confirmPassword'],
  });

export type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;

export const mfaSetupCodeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'auth.mfaCodeLength'),
});

export type MfaSetupCodeFormData = z.infer<typeof mfaSetupCodeSchema>;

export interface MfaSetupPayload {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface DeviceItem {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet' | string;
  trusted: boolean;
  lastActive: string;
}

export interface PasskeyItem {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt?: string | null;
}

export interface SecurityEventItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  ip?: string;
  location?: string;
  device?: string;
}

export type SecurityTab = 'password' | 'mfa' | 'passkeys' | 'sessions' | 'devices' | 'events';
