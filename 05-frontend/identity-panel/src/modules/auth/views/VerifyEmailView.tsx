'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { ArrowLeftIcon, CheckCircleIcon, DangerIcon, RefreshIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/core/ui/input-otp';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useEmailVerification } from '../hooks/use-email-verification';
import { useAuthFlowStore } from '../store/auth-flow.store';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function VerifyEmailView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get('token');

  const [code, setCode] = React.useState(queryToken || '');
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = React.useState('');
  const [now, setNow] = React.useState(() => Date.now());
  const otpCooldownUntil = useAuthFlowStore((s) => s.otpCooldownUntil);

  const { verifyMutation, resendMutation } = useEmailVerification();

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const resendSecondsLeft = otpCooldownUntil
    ? Math.max(0, Math.ceil((otpCooldownUntil - now) / 1000))
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tokenValue = (queryToken ?? code).trim();
    if (!tokenValue) {
      setStatus('error');
      setErrorMessage(t('auth.invalidToken'));
      return;
    }

    try {
      await verifyMutation.mutateAsync({ token: tokenValue });
      setStatus('success');
      toast.success(t('auth.emailVerified'));
      window.setTimeout(() => navigate('/signin', { replace: true }), 1500);
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.verificationFailed');
      setStatus('error');
      setErrorMessage(msg);
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const handleResend = async () => {
    try {
      await resendMutation.mutateAsync(undefined);
      toast.success(t('auth.verificationEmailSent'));
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.resendFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  if (status === 'success') {
    return (
      <div className="w-full">
        <Card>
          <CardHeader className="text-center">
            <CheckCircleIcon className="mx-auto mb-4 h-12 w-12 text-success" />
            <CardTitle>{t('auth.emailVerified')}</CardTitle>
            <CardDescription>{t('auth.emailVerifiedDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/signin">
                <ArrowLeftIcon className="me-2 h-4 w-4 rtl:rotate-180" />
                {t('auth.signIn')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.verifyEmail')}
        description={
          verifyMutation.isPending ? t('auth.verifying') : t('auth.verifyEmailDescription')
        }
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          {status === 'error' ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <DangerIcon className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!queryToken ? (
              <div className="flex flex-col items-center space-y-2">
                <InputOTP
                  maxLength={AUTH_POLICY.otpLength}
                  value={code}
                  onChange={setCode}
                  disabled={verifyMutation.isPending}
                  aria-label={t('auth.verificationCode')}
                >
                  <InputOTPGroup dir="ltr">
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={verifyMutation.isPending}
            >
              {verifyMutation.isPending ? t('auth.verifying') : t('auth.verify')}
            </Button>
          </form>

          <div className="text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResend}
              disabled={resendMutation.isPending || resendSecondsLeft > 0}
            >
              <RefreshIcon
                className={`me-1.5 h-3.5 w-3.5 ${resendMutation.isPending ? 'animate-spin' : ''}`}
              />
              {resendSecondsLeft > 0
                ? t('auth.resendInSeconds', { seconds: resendSecondsLeft })
                : t('auth.resendEmail')}
            </Button>
          </div>

          <div className="text-center">
            <Link to="/signin" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
              <ArrowLeftIcon className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{t('auth.backToSignIn')}</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
