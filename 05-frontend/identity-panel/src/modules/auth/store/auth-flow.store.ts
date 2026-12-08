import { create } from 'zustand';
import type { SignUpStep1Data } from '../types/auth.types';

export type SignUpStep = 1 | 2 | 3;
export type SignInMode = 'password' | 'otp';

interface AuthFlowState {
  signInMode: SignInMode;
  otpChallengeIdentifier: string | null;
  signUpStep: SignUpStep;
  signUpDraft: SignUpStep1Data | null;
  pendingVerificationTarget: string | null;
  otpCooldownUntil: number | null;

  setSignInMode: (mode: SignInMode) => void;
  setOtpChallengeIdentifier: (identifier: string | null) => void;
  setSignUpStep: (step: SignUpStep) => void;
  setSignUpDraft: (draft: SignUpStep1Data | null) => void;
  setPendingVerificationTarget: (target: string | null) => void;
  startOtpCooldown: (seconds: number) => void;
  resetSignUpFlow: () => void;
  resetAllFlows: () => void;
}

export const useAuthFlowStore = create<AuthFlowState>()((set) => ({
  signInMode: 'password',
  otpChallengeIdentifier: null,
  signUpStep: 1,
  signUpDraft: null,
  pendingVerificationTarget: null,
  otpCooldownUntil: null,

  setSignInMode: (signInMode) => set({ signInMode }),
  setOtpChallengeIdentifier: (otpChallengeIdentifier) => set({ otpChallengeIdentifier }),
  setSignUpStep: (signUpStep) => set({ signUpStep }),
  setSignUpDraft: (signUpDraft) => set({ signUpDraft }),
  setPendingVerificationTarget: (pendingVerificationTarget) => set({ pendingVerificationTarget }),
  startOtpCooldown: (seconds) => set({ otpCooldownUntil: Date.now() + seconds * 1000 }),
  resetSignUpFlow: () =>
    set({
      signUpStep: 1,
      signUpDraft: null,
      pendingVerificationTarget: null,
      otpCooldownUntil: null,
    }),
  resetAllFlows: () =>
    set({
      signInMode: 'password',
      otpChallengeIdentifier: null,
      signUpStep: 1,
      signUpDraft: null,
      pendingVerificationTarget: null,
      otpCooldownUntil: null,
    }),
}));
