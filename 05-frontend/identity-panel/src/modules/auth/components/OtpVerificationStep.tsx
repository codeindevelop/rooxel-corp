import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { DangerIcon, HourglassIcon, RefreshIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/core/ui/input-otp';
import { AUTH_POLICY } from '../constants/auth.constants';

interface OtpVerificationStepProps {
  target: string;
  value: string;
  onChange: (code: string) => void;
  onSubmit: () => void;
  onResend: () => void;
  onBack?: () => void;
  cooldownUntil: number | null;
  isSubmitting?: boolean;
  isResending?: boolean;
  errorMessage?: string | null;
  retryAfterSeconds?: number;
  submitLabel?: string;
}

export function OtpVerificationStep({
  target,
  value,
  onChange,
  onSubmit,
  onResend,
  onBack,
  cooldownUntil,
  isSubmitting = false,
  isResending = false,
  errorMessage,
  retryAfterSeconds,
  submitLabel,
}: OtpVerificationStepProps) {
  const { t } = useTranslation();
  const [now, setNow] = React.useState(() => Date.now());
  const [expiresAt] = React.useState(() => Date.now() + AUTH_POLICY.otpExpirationSeconds * 1000);

  React.useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const resendSecondsLeft = cooldownUntil
    ? Math.max(0, Math.ceil((cooldownUntil - now) / 1000))
    : 0;
  const expirySecondsLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const isExpired = expirySecondsLeft === 0;

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border bg-muted/40 p-3 text-center text-sm">
        <p className="text-muted-foreground">
          {t('auth.otpSentTo', { target })}
        </p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <HourglassIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {isExpired ? (
            <span className="text-destructive">{t('auth.otpExpired')}</span>
          ) : (
            <span>
              {t('auth.otpExpiresIn', { time: formatDuration(expirySecondsLeft) })}
            </span>
          )}
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <DangerIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p>{errorMessage}</p>
            {retryAfterSeconds ? (
              <p className="mt-1 text-xs">
                {t('auth.rateLimitWait', { seconds: retryAfterSeconds })}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col items-center space-y-2">
        <InputOTP
          maxLength={AUTH_POLICY.otpLength}
          value={value}
          onChange={onChange}
          disabled={isSubmitting}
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

      <Button
        type="button"
        className="w-full"
        size="lg"
        onClick={onSubmit}
        loading={isSubmitting}
        disabled={isSubmitting || value.length !== AUTH_POLICY.otpLength || isExpired}
      >
        {submitLabel ?? t('auth.verify')}
      </Button>

      <div className="flex items-center justify-between gap-2 text-sm">
        {onBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            disabled={isSubmitting}
          >
            {t('common.back')}
          </Button>
        ) : (
          <span />
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onResend}
          disabled={isResending || resendSecondsLeft > 0}
        >
          <RefreshIcon
            className={`me-1.5 h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {resendSecondsLeft > 0
            ? t('auth.resendInSeconds', { seconds: resendSecondsLeft })
            : t('auth.resendCode')}
        </Button>
      </div>
    </div>
  );
}
