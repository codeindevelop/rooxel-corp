'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  DangerIcon,
  MailIcon,
  UserIcon,
  UserIdIcon,
} from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Checkbox } from '@/core/ui/checkbox';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useOAuth } from '../hooks/use-oauth';
import { usePasswordLogin } from '../hooks/use-password-login';
import { useRegistration } from '../hooks/use-registration';
import { buildSignUpPayload, detectIdentifierKind } from '../lib/identifier';
import { useAuthFlowStore } from '../store/auth-flow.store';
import {
  signUpStep1Schema,
  signUpStep2Schema,
  type OAuthProvider,
  type SignUpStep1Data,
  type SignUpStep2Data,
} from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { OAuthButtons } from '../components/OAuthButtons';
import { OtpVerificationStep } from '../components/OtpVerificationStep';
import { PasswordField } from '../components/PasswordField';
import { RegistrationStepper } from '../components/RegistrationStepper';

export function SignUpView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';

  const signUpStep = useAuthFlowStore((s) => s.signUpStep);
  const setSignUpStep = useAuthFlowStore((s) => s.setSignUpStep);
  const signUpDraft = useAuthFlowStore((s) => s.signUpDraft);
  const setSignUpDraft = useAuthFlowStore((s) => s.setSignUpDraft);
  const pendingVerificationTarget = useAuthFlowStore((s) => s.pendingVerificationTarget);
  const otpCooldownUntil = useAuthFlowStore((s) => s.otpCooldownUntil);
  const resetSignUpFlow = useAuthFlowStore((s) => s.resetSignUpFlow);

  const [otpCode, setOtpCode] = React.useState('');
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = React.useState<number | undefined>();

  const { registerMutation, verifyOtpMutation, resendOtpMutation } = useRegistration();
  const passwordLogin = usePasswordLogin();
  const { beginOAuth } = useOAuth();

  const step1Form = useForm<SignUpStep1Data>({
    resolver: zodResolver(signUpStep1Schema),
    defaultValues: signUpDraft ?? {
      firstName: '',
      lastName: '',
      identifier: '',
      contactEmail: '',
      username: '',
      termsAccepted: false,
    },
  });

  const step2Form = useForm<SignUpStep2Data>({
    resolver: zodResolver(signUpStep2Schema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const watchedIdentifier = useWatch({
    control: step1Form.control,
    name: 'identifier',
  });
  const watchedPassword = useWatch({
    control: step2Form.control,
    name: 'password',
  });

  const identifierKind = detectIdentifierKind(watchedIdentifier || '');
  const needsContactInput = Boolean(watchedIdentifier?.trim()) && identifierKind === 'username';

  const handleStep1Submit = (data: SignUpStep1Data) => {
    setSignUpDraft(data);
    setSignUpStep(2);
  };

  const handleStep2Submit = async (data: SignUpStep2Data) => {
    if (!signUpDraft) {
      setSignUpStep(1);
      return;
    }

    const payload = buildSignUpPayload(signUpDraft, data.password);
    try {
      const { response } = await registerMutation.mutateAsync(payload);
      if (!response.requiresVerification) {
        if (!response.tokens && payload.email) {
          await passwordLogin.mutateAsync({
            identifier: payload.email,
            password: data.password,
          });
        }
        toast.success(t('auth.registrationSuccess'), { description: t('common.welcome') });
        resetSignUpFlow();
        navigate(callbackUrl, { replace: true });
      } else {
        toast.success(t('auth.registrationSuccess'), {
          description: t('auth.verificationEmailSent'),
        });
      }
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.registrationFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.length !== AUTH_POLICY.otpLength) return;
    setOtpError(null);
    setRetryAfterSeconds(undefined);
    try {
      await verifyOtpMutation.mutateAsync({ token: otpCode });
      toast.success(t('auth.emailVerified'));
      resetSignUpFlow();
      navigate('/signin', { replace: true });
    } catch (error) {
      if (isApiError(error) && error.isRateLimited) {
        setRetryAfterSeconds(error.retryAfterSeconds);
      }
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.verificationFailed');
      setOtpError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleResendOtp = async () => {
    setOtpError(null);
    setRetryAfterSeconds(undefined);
    try {
      await resendOtpMutation.mutateAsync(pendingVerificationTarget ?? undefined);
      toast.success(t('auth.verificationEmailSent'));
    } catch (error) {
      if (isApiError(error) && error.isRateLimited) {
        setRetryAfterSeconds(error.retryAfterSeconds);
      }
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.resendFailed');
      setOtpError(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleOAuth = (provider: OAuthProvider) => {
    beginOAuth(provider, callbackUrl);
  };

  const isBusy =
    registerMutation.isPending ||
    passwordLogin.isPending ||
    verifyOtpMutation.isPending ||
    resendOtpMutation.isPending;

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.signUp')}
        description={t('auth.signUpDescription')}
      />

      <Card>
        <CardContent className="space-y-5 pt-6">
          <RegistrationStepper currentStep={signUpStep} />

          {signUpStep === 1 ? (
            <>
              <form
                onSubmit={step1Form.handleSubmit(handleStep1Submit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstName">{t('profile.firstName')}</Label>
                    <Input
                      id="signup-firstName"
                      type="text"
                      placeholder={t('auth.enterFirstName')}
                      error={
                        step1Form.formState.errors.firstName?.message
                          ? t(step1Form.formState.errors.firstName.message)
                          : undefined
                      }
                      icon={<UserIcon className="h-4 w-4" />}
                      {...step1Form.register('firstName')}
                      autoComplete="given-name"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastName">{t('profile.lastName')}</Label>
                    <Input
                      id="signup-lastName"
                      type="text"
                      placeholder={t('auth.enterLastName')}
                      error={
                        step1Form.formState.errors.lastName?.message
                          ? t(step1Form.formState.errors.lastName.message)
                          : undefined
                      }
                      icon={<UserIcon className="h-4 w-4" />}
                      {...step1Form.register('lastName')}
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-identifier">{t('auth.identifierLabel')}</Label>
                  <Input
                    id="signup-identifier"
                    type="text"
                    placeholder={t('auth.enterIdentifier')}
                    error={
                      step1Form.formState.errors.identifier?.message
                        ? t(step1Form.formState.errors.identifier.message)
                        : undefined
                    }
                    icon={<UserIdIcon className="h-4 w-4" />}
                    {...step1Form.register('identifier')}
                    autoComplete="username"
                  />
                </div>

                {needsContactInput ? (
                  <div className="space-y-2">
                    <Label htmlFor="signup-contactEmail">
                      {t('auth.verificationContactLabel')}
                    </Label>
                    <Input
                      id="signup-contactEmail"
                      type="text"
                      placeholder={t('auth.enterEmailOrMobile')}
                      error={
                        step1Form.formState.errors.contactEmail?.message
                          ? t(step1Form.formState.errors.contactEmail.message)
                          : undefined
                      }
                      icon={<MailIcon className="h-4 w-4" />}
                      {...step1Form.register('contactEmail')}
                      autoComplete="email"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="signup-username">{t('auth.usernameOptional')}</Label>
                    <Input
                      id="signup-username"
                      type="text"
                      placeholder={t('auth.enterUsername')}
                      error={
                        step1Form.formState.errors.username?.message
                          ? t(step1Form.formState.errors.username.message)
                          : undefined
                      }
                      icon={<UserIcon className="h-4 w-4" />}
                      {...step1Form.register('username')}
                      autoComplete="username"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Controller
                    control={step1Form.control}
                    name="termsAccepted"
                    render={({ field }) => (
                      <Label className="flex cursor-pointer items-start gap-2">
                        <Checkbox
                          checked={Boolean(field.value)}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                        <span className="text-sm font-normal leading-snug text-muted-foreground">
                          {t('auth.iAgreeTo')}{' '}
                          <Link
                            to="/terms"
                            className="text-primary hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {t('auth.termsOfService')}
                          </Link>{' '}
                          {t('auth.and')}{' '}
                          <Link
                            to="/privacy"
                            className="text-primary hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {t('auth.privacyPolicy')}
                          </Link>
                        </span>
                      </Label>
                    )}
                  />
                  {step1Form.formState.errors.termsAccepted?.message ? (
                    <p className="text-sm text-destructive" role="alert">
                      {t(step1Form.formState.errors.termsAccepted.message)}
                    </p>
                  ) : null}
                </div>

                <Button type="submit" className="w-full" size="lg">
                  <span>{t('auth.nextStep')}</span>
                  <ArrowRightIcon className="ms-2 h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </form>

              <Separator />

              <OAuthButtons disabled={isBusy} onSelectProvider={handleOAuth} />
            </>
          ) : null}

          {signUpStep === 2 ? (
            <form
              onSubmit={step2Form.handleSubmit(handleStep2Submit)}
              className="space-y-4"
            >
              {registerMutation.isError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <DangerIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isApiError(registerMutation.error)
                      ? registerMutation.error.firstMessage
                      : t('auth.registrationFailed')}
                  </span>
                </div>
              ) : null}

              <PasswordField
                id="signup-password"
                label={t('auth.password')}
                placeholder={t('auth.enterPassword')}
                currentValue={watchedPassword || ''}
                showStrength
                showGenerator
                onGeneratePassword={(generated) => {
                  step2Form.setValue('password', generated, { shouldValidate: true });
                  step2Form.setValue('confirmPassword', generated, { shouldValidate: true });
                }}
                error={
                  step2Form.formState.errors.password?.message
                    ? t(step2Form.formState.errors.password.message)
                    : undefined
                }
                disabled={isBusy}
                autoComplete="new-password"
                {...step2Form.register('password')}
              />

              <PasswordField
                id="signup-confirmPassword"
                label={t('auth.confirmPassword')}
                placeholder={t('auth.enterPassword')}
                error={
                  step2Form.formState.errors.confirmPassword?.message
                    ? t(step2Form.formState.errors.confirmPassword.message)
                    : undefined
                }
                disabled={isBusy}
                autoComplete="new-password"
                {...step2Form.register('confirmPassword')}
              />

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSignUpStep(1)}
                  disabled={isBusy}
                >
                  <ArrowLeftIcon className="me-2 h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  <span>{t('common.back')}</span>
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  size="lg"
                  loading={registerMutation.isPending || passwordLogin.isPending}
                >
                  {t('auth.createAccount')}
                </Button>
              </div>
            </form>
          ) : null}

          {signUpStep === 3 ? (
            <OtpVerificationStep
              target={
                pendingVerificationTarget ||
                signUpDraft?.contactEmail ||
                signUpDraft?.identifier ||
                ''
              }
              value={otpCode}
              onChange={setOtpCode}
              onSubmit={handleVerifyOtp}
              onResend={handleResendOtp}
              onBack={() => setSignUpStep(2)}
              cooldownUntil={otpCooldownUntil}
              isSubmitting={verifyOtpMutation.isPending}
              isResending={resendOtpMutation.isPending}
              errorMessage={otpError}
              retryAfterSeconds={retryAfterSeconds}
              submitLabel={t('auth.verifyAndComplete')}
            />
          ) : null}

          <p className="text-center text-sm text-muted-foreground">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link to="/signin" className="font-medium text-primary hover:underline">
              {t('auth.signIn')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
