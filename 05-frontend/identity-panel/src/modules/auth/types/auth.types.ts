import { z } from 'zod';
import { AUTH_POLICY } from '../constants/auth.constants';

export type IdentifierKind = 'email' | 'mobile' | 'username';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MOBILE_REGEX = /^\+?[1-9]\d{6,14}$/;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export function isValidIdentifier(value: string): boolean {
  const trimmed = value.trim();
  return (
    EMAIL_REGEX.test(trimmed) ||
    MOBILE_REGEX.test(trimmed) ||
    USERNAME_REGEX.test(trimmed)
  );
}

export const identifierSchema = z
  .string()
  .trim()
  .min(1, 'auth.validation.identifierRequired')
  .refine(isValidIdentifier, 'auth.validation.invalidIdentifier');

export const passwordPolicySchema = z
  .string()
  .min(AUTH_POLICY.passwordMinLength, 'auth.passwordMinLength')
  .max(AUTH_POLICY.passwordMaxLength, 'auth.passwordMaxLength')
  .refine((value) => /[a-z]/.test(value), 'auth.validation.passwordLowercase')
  .refine((value) => /[A-Z]/.test(value), 'auth.validation.passwordUppercase')
  .refine((value) => /\d/.test(value), 'auth.validation.passwordNumber')
  .refine((value) => /[^A-Za-z0-9]/.test(value), 'auth.validation.passwordSymbol');

export const signInSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, 'auth.passwordRequired'),
  rememberMe: z.boolean().optional(),
});

export type SignInFormData = z.infer<typeof signInSchema>;

export const otpLoginRequestSchema = z.object({
  identifier: identifierSchema,
});

export type OtpLoginRequestFormData = z.infer<typeof otpLoginRequestSchema>;

export const otpLoginVerifySchema = z.object({
  identifier: identifierSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'auth.validation.otpDigits'),
});

export type OtpLoginVerifyFormData = z.infer<typeof otpLoginVerifySchema>;

export const signUpStep1Schema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, 'auth.validation.firstNameRequired')
      .max(60, 'auth.validation.nameMaxLength'),
    lastName: z
      .string()
      .trim()
      .min(1, 'auth.validation.lastNameRequired')
      .max(60, 'auth.validation.nameMaxLength'),
    identifier: identifierSchema,
    contactEmail: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || EMAIL_REGEX.test(val) || MOBILE_REGEX.test(val),
        'auth.validation.invalidContact'
      ),
    username: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || USERNAME_REGEX.test(val),
        'auth.usernameFormat'
      ),
    termsAccepted: z.boolean().refine((val) => val === true, 'auth.termsRequired'),
  })
  .superRefine((data, ctx) => {
    const trimmed = data.identifier.trim();
    const isUsernameOnly =
      !EMAIL_REGEX.test(trimmed) && !MOBILE_REGEX.test(trimmed);
    if (isUsernameOnly && (!data.contactEmail || data.contactEmail.trim().length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contactEmail'],
        message: 'auth.validation.contactRequiredForUsername',
      });
    }
  });

export type SignUpStep1Data = z.infer<typeof signUpStep1Schema>;

export const signUpStep2Schema = z
  .object({
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, 'auth.confirmPasswordRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.passwordMismatch',
    path: ['confirmPassword'],
  });

export type SignUpStep2Data = z.infer<typeof signUpStep2Schema>;

export const signUpOtpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'auth.validation.otpDigits'),
});

export type SignUpOtpData = z.infer<typeof signUpOtpSchema>;

export const forgotPasswordSchema = z.object({
  identifier: identifierSchema,
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, 'auth.confirmPasswordRequired'),
    token: z.string().min(1, 'auth.tokenRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.passwordMismatch',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const mfaSetupSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'auth.mfaCodeLength'),
});

export type MFASetupFormData = z.infer<typeof mfaSetupSchema>;

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, 'auth.tokenRequired'),
});

export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;

export interface SignUpPayload {
  email?: string;
  phoneNumber?: string;
  username: string;
  password: string;
  displayName: string;
  firstName: string;
  lastName: string;
}

export interface SignUpResponse {
  user: import('@/store').CurrentUser;
  requiresVerification: boolean;
  tokens?: import('@/lib/api').TokenResponse;
}

export interface SignInResponse {
  tokens: import('@/lib/api').TokenResponse;
  user: import('@/store').CurrentUser;
}

export interface MFASetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export type OAuthProvider = 'google' | 'github';
