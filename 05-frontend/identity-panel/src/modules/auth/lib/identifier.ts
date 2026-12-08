import {
  EMAIL_REGEX,
  MOBILE_REGEX,
  type IdentifierKind,
  type SignUpPayload,
  type SignUpStep1Data,
} from '../types/auth.types';

export function detectIdentifierKind(raw: string): IdentifierKind {
  const value = raw.trim();
  if (EMAIL_REGEX.test(value)) return 'email';
  if (MOBILE_REGEX.test(value)) return 'mobile';
  return 'username';
}

export function deriveUsername(step1: SignUpStep1Data): string {
  if (step1.username && step1.username.trim().length >= 3) {
    return step1.username.trim();
  }
  const kind = detectIdentifierKind(step1.identifier);
  if (kind === 'username') {
    return step1.identifier.trim();
  }
  if (kind === 'email') {
    const local = step1.identifier.split('@')[0]?.replace(/[^a-zA-Z0-9_]/g, '_') || 'user';
    return local.length >= 3 ? local.slice(0, 30) : `${local}_user`;
  }
  const digits = step1.identifier.replace(/\D/g, '');
  return `u_${digits.slice(-8) || 'account'}`;
}

export function buildSignUpPayload(step1: SignUpStep1Data, password: string): SignUpPayload {
  const primary = step1.identifier.trim();
  const primaryKind = detectIdentifierKind(primary);
  const contact = step1.contactEmail?.trim();
  const contactKind = contact ? detectIdentifierKind(contact) : null;

  const email =
    primaryKind === 'email'
      ? primary
      : contactKind === 'email'
        ? contact
        : undefined;

  const phoneNumber =
    primaryKind === 'mobile'
      ? primary
      : contactKind === 'mobile'
        ? contact
        : undefined;

  const firstName = step1.firstName.trim();
  const lastName = step1.lastName.trim();

  return {
    email,
    phoneNumber,
    username: deriveUsername(step1),
    password,
    firstName,
    lastName,
    displayName: `${firstName} ${lastName}`.trim(),
  };
}
