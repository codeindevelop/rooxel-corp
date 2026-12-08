'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { DangerIcon, KeyMinimalisticIcon, LockIcon, UserIdIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Checkbox } from '@/core/ui/checkbox';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useOAuth } from '../hooks/use-oauth';
import { useOtpLogin } from '../hooks/use-otp-login';
import { usePasswordLogin } from '../hooks/use-password-login';
import { useAuthFlowStore } from '../store/auth-flow.store';
import {
  otpLoginRequestSchema,
  signInSchema,
  type OAuthProvider,
  type OtpLoginRequestFormData,
  type SignInFormData,
} from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { OAuthButtons } from '../components/OAuthButtons';
import { OtpVerificationStep } from '../components/OtpVerificationStep';
import { PasswordField } from '../components/PasswordField';

export function SignInView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';

  const signInMode = useAuthFlowStore((s) => s.signInMode);
  const setSignInMode = useAuthFlowStore((s) => s.setSignInMode);
  const otpChallengeIdentifier = useAuthFlowStore((s) => s.otpChallengeIdentifier);
  const setOtpChallengeIdentifier = useAuthFlowStore((s) => s.setOtpChallengeIdentifier);
  const otpCooldownUntil = useAuthFlowStore((s) => s.otpCooldownUntil);

  const [otpCode, setOtpCode] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = React.useState<number | undefined>();

  const passwordLogin = usePasswordLogin();
  const { requestOtp, verifyOtp } = useOtpLogin();
  const { beginOAuth } = useOAuth();

  const passwordForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: false,
    },
  });

  const otpRequestForm = useForm<OtpLoginRequestFormData>({
    resolver: zodResolver(otpLoginRequestSchema),
    defaultValues: {
      identifier: '',
    },
  });

  const resolveErrorMessage = (error: unknown, fallbackKey: string): string => {
    if (isApiError(error)) {
      if (error.status === 404 || error.status === 501) {
        return t('auth.otpLoginUnavailable');
      }
      if (error.isRateLimited) {
        setRetryAfterSeconds(error.retryAfterSeconds);
      }
      return error.firstMessage;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return t(fallbackKey);
  };

  const handlePasswordSubmit = async (data: SignInFormData) => {
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await passwordLogin.mutateAsync(data);
      toast.success(t('auth.signIn'), { description: t('common.welcome') });
      navigate(callbackUrl, { replace: true });
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.invalidCredentials');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOtpRequest = async (data: OtpLoginRequestFormData) => {
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await requestOtp.mutateAsync(data);
      setOtpCode('');
      toast.success(t('auth.otpSentTitle'));
    } catch (error) {
      const msg = resolveErrorMessage(error, 'auth.otpRequestFailed');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOtpVerify = async () => {
    if (!otpChallengeIdentifier || otpCode.length !== AUTH_POLICY.otpLength) return;
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await verifyOtp.mutateAsync({ identifier: otpChallengeIdentifier, code: otpCode });
      toast.success(t('auth.signIn'), { description: t('common.welcome') });
      navigate(callbackUrl, { replace: true });
    } catch (error) {
      const msg = resolveErrorMessage(error, 'auth.verificationFailed');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleResendOtp = async () => {
    if (!otpChallengeIdentifier) return;
    setFormError(null);
    setRetryAfterSeconds(undefined);
    try {
      await requestOtp.mutateAsync({ identifier: otpChallengeIdentifier });
      toast.success(t('auth.otpSentTitle'));
    } catch (error) {
      const msg = resolveErrorMessage(error, 'auth.resendFailed');
      setFormError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOAuth = (provider: OAuthProvider) => {
    beginOAuth(provider, callbackUrl);
  };

  const isBusy =
    passwordLogin.isPending || requestOtp.isPending || verifyOtp.isPending;

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.signIn')}
        description={t('auth.signInDescription')}
      />

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={signInMode === 'password'}
              onClick={() => {
                setSignInMode('password');
                setFormError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                signInMode === 'password'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LockIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('auth.passwordLoginTab')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={signInMode === 'otp'}
              onClick={() => {
                setSignInMode('otp');
                setFormError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                signInMode === 'otp'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <KeyMinimalisticIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('auth.loginWithOtp')}</span>
            </button>
          </div>

          {formError && !(signInMode === 'otp' && otpChallengeIdentifier) ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <DangerIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          ) : null}

          {signInMode === 'password' ? (
            <form
              onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="signin-identifier">{t('auth.identifierLabel')}</Label>
                <Input
                  id="signin-identifier"
                  type="text"
                  placeholder={t('auth.enterIdentifier')}
                  error={
                    passwordForm.formState.errors.identifier?.message
                      ? t(passwordForm.formState.errors.identifier.message)
                      : undefined
                  }
                  icon={<UserIdIcon className="h-4 w-4" />}
                  {...passwordForm.register('identifier')}
                  disabled={isBusy}
                  autoComplete="username"
                  autoFocus
                />
              </div>

              <PasswordField
                id="signin-password"
                label={t('auth.password')}
                placeholder={t('auth.enterPassword')}
                error={
                  passwordForm.formState.errors.password?.message
                    ? t(passwordForm.formState.errors.password.message)
                    : undefined
                }
                disabled={isBusy}
                autoComplete="current-password"
                rightLabelSlot={
                  <Link
                    to="/forgot-password"
                    className="text-xs text-primary hover:underline"
                  >
                    {t('auth.forgotPassword')}
                  </Link>
                }
                {...passwordForm.register('password')}
              />

              <div className="flex items-center justify-between">
                <Controller
                  control={passwordForm.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <Label className="flex cursor-pointer items-center gap-2">
                      <Checkbox
                        checked={Boolean(field.value)}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        disabled={isBusy}
                      />
                      <span className="text-sm font-normal">{t('auth.rememberMe')}</span>
                    </Label>
                  )}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={passwordLogin.isPending}
              >
                {t('auth.signIn')}
              </Button>
            </form>
          ) : otpChallengeIdentifier ? (
            <OtpVerificationStep
              target={otpChallengeIdentifier}
              value={otpCode}
              onChange={setOtpCode}
              onSubmit={handleOtpVerify}
              onResend={handleResendOtp}
              onBack={() => {
                setOtpChallengeIdentifier(null);
                setOtpCode('');
                setFormError(null);
              }}
              cooldownUntil={otpCooldownUntil}
              isSubmitting={verifyOtp.isPending}
              isResending={requestOtp.isPending}
              errorMessage={formError}
              retryAfterSeconds={retryAfterSeconds}
              submitLabel={t('auth.verifyAndSignIn')}
            />
          ) : (
            <form
              onSubmit={otpRequestForm.handleSubmit(handleOtpRequest)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="otp-identifier">{t('auth.identifierLabel')}</Label>
                <Input
                  id="otp-identifier"
                  type="text"
                  placeholder={t('auth.enterIdentifier')}
                  error={
                    otpRequestForm.formState.errors.identifier?.message
                      ? t(otpRequestForm.formState.errors.identifier.message)
                      : undefined
                  }
                  icon={<UserIdIcon className="h-4 w-4" />}
                  {...otpRequestForm.register('identifier')}
                  disabled={isBusy}
                  autoComplete="username"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground">{t('auth.otpLoginHint')}</p>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={requestOtp.isPending}
              >
                {t('auth.sendOneTimeCode')}
              </Button>
            </form>
          )}

          <Separator />

          <OAuthButtons disabled={isBusy} onSelectProvider={handleOAuth} />

          <p className="text-center text-sm text-muted-foreground">
            {t('auth.dontHaveAccount')}{' '}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              {t('auth.signUp')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
