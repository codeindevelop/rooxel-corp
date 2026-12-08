import { describe, expect, it } from 'vitest';
import { AUTH_POLICY } from '../constants/auth.constants';
import { detectIdentifierKind, buildSignUpPayload } from '../lib/identifier';
import {
  evaluatePasswordStrength,
  generateSecurePassword,
} from '../utils/password-generator';

describe('password generator and policy helpers', () => {
  it('generates unique cryptographically random passwords satisfying every policy check', () => {
    const generatedA = generateSecurePassword();
    const generatedB = generateSecurePassword();

    expect(generatedA).not.toBe(generatedB);
    expect(generatedA.length).toBe(AUTH_POLICY.generatedPasswordLength);

    const strength = evaluatePasswordStrength(generatedA);
    expect(strength.score).toBe(5);
    expect(strength.checks).toEqual({
      minLength: true,
      lowercase: true,
      uppercase: true,
      digit: true,
      symbol: true,
    });
  });

  it('enforces a minimum generated length of 12 even if a smaller length is requested', () => {
    const password = generateSecurePassword(6);
    expect(password.length).toBeGreaterThanOrEqual(12);
    expect(evaluatePasswordStrength(password).score).toBe(5);
  });

  it('classifies email, phone, and username identifiers accurately', () => {
    expect(detectIdentifierKind('ada@rooxel.io')).toBe('email');
    expect(detectIdentifierKind('+989123456789')).toBe('mobile');
    expect(detectIdentifierKind('ada_lovelace')).toBe('username');
  });

  it('maps username registration draft + contact verification channel into SignUpPayload', () => {
    const payload = buildSignUpPayload(
      {
        firstName: 'Ada',
        lastName: 'Lovelace',
        identifier: 'ada_lovelace',
        contactEmail: 'ada@rooxel.io',
        username: '',
        termsAccepted: true,
      },
      'StrongPass!123'
    );

    expect(payload).toEqual({
      email: 'ada@rooxel.io',
      username: 'ada_lovelace',
      password: 'StrongPass!123',
      firstName: 'Ada',
      lastName: 'Lovelace',
      displayName: 'Ada Lovelace',
    });
  });
});
