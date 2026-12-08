import { AUTH_POLICY } from '../constants/auth.constants';

const LOWERCASE = 'abcdefghijkmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}';
const ALL_CHARSETS = `${LOWERCASE}${UPPERCASE}${DIGITS}${SYMBOLS}`;

function getRandomInt(maxExclusive: number): number {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Cryptographically secure random generator is unavailable.');
  }

  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);
  let value: number;
  do {
    cryptoObj.getRandomValues(buffer);
    value = buffer[0] ?? 0;
  } while (value >= limit);

  return value % maxExclusive;
}

function pickChar(charset: string): string {
  return charset.charAt(getRandomInt(charset.length));
}

export function generateSecurePassword(
  length: number = AUTH_POLICY.generatedPasswordLength
): string {
  const targetLength = Math.max(length, 12);
  const chars: string[] = [
    pickChar(LOWERCASE),
    pickChar(UPPERCASE),
    pickChar(DIGITS),
    pickChar(SYMBOLS),
  ];

  for (let i = chars.length; i < targetLength; i++) {
    chars.push(pickChar(ALL_CHARSETS));
  }

  // Fisher-Yates shuffle via crypto.getRandomValues
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j]!;
    chars[j] = tmp!;
  }

  return chars.join('');
}

export interface PasswordStrengthResult {
  score: number; // 0-5
  checks: {
    minLength: boolean;
    lowercase: boolean;
    uppercase: boolean;
    digit: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= AUTH_POLICY.passwordMinLength,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    digit: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  return { score, checks };
}
