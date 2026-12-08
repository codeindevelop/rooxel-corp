'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import {
  CheckIcon,
  CopyIcon,
  DangerIcon,
  ShieldIcon,
  SmartphoneIcon,
} from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { cn } from '@/core/utils/cn';
import { useMfaSetup } from '../hooks/use-mfa-setup';
import { mfaSetupSchema, type MFASetupFormData, type MFASetupResponse } from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function MFASetupView() {
  const { t } = useTranslation();
  const [step, setStep] = React.useState<'setup' | 'verify' | 'complete'>('setup');
  const [mfaData, setMfaData] = React.useState<MFASetupResponse | null>(null);
  const [copiedCodes, setCopiedCodes] = React.useState<Set<number>>(new Set());
  const { setupMutation, enableMutation } = useMfaSetup();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MFASetupFormData>({
    resolver: zodResolver(mfaSetupSchema),
  });

  const handleSetup = async () => {
    try {
      const data = await setupMutation.mutateAsync();
      setMfaData(data);
      setStep('verify');
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.mfaSetupFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const onSubmit = async (data: MFASetupFormData) => {
    if (!mfaData) return;
    try {
      const result = await enableMutation.mutateAsync(data);
      setMfaData((prev) => (prev ? { ...prev, backupCodes: result.backupCodes } : null));
      setStep('complete');
      toast.success(t('auth.mfaEnabled'));
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.mfaEnableFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  const copyCode = async (index: number) => {
    const code = mfaData?.backupCodes[index];
    if (!code || !navigator.clipboard) return;
    await navigator.clipboard.writeText(code);
    setCopiedCodes((prev) => new Set([...prev, index]));
    window.setTimeout(() => {
      setCopiedCodes((prev) => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
    }, 2000);
  };

  const copyAllCodes = async () => {
    if (!mfaData?.backupCodes || !navigator.clipboard) return;
    await navigator.clipboard.writeText(mfaData.backupCodes.join('\n'));
    toast.success(t('auth.copiedToClipboard'));
  };

  if (step === 'setup') {
    return (
      <div className="w-full">
        <AuthBrandHeader
          title={t('auth.setupMfa')}
          description={t('auth.setupMfaDescription')}
        />

        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="text-center">
              <ShieldIcon className="mx-auto mb-4 h-16 w-16 text-primary" />
              <h2 className="text-lg font-semibold">{t('auth.mfaStep1Title')}</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                {t('auth.mfaStep1Description')}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              {['Google Authenticator', 'Authy', '1Password'].map((app) => (
                <div key={app} className="rounded-lg border p-3">
                  <SmartphoneIcon className="mx-auto mb-2 h-7 w-7 text-primary" />
                  <span className="text-xs font-medium">{app}</span>
                </div>
              ))}
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleSetup}
              loading={setupMutation.isPending}
            >
              {t('auth.nextStep')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'verify' && mfaData) {
    return (
      <div className="w-full">
        <AuthBrandHeader
          title={t('auth.verifyMfa')}
          description={t('auth.verifyMfaDescription')}
        />

        <Card>
          <CardContent className="pt-6">
            <Tabs defaultValue="qr" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="qr">{t('auth.qrCode')}</TabsTrigger>
                <TabsTrigger value="manual">{t('auth.manualEntry')}</TabsTrigger>
              </TabsList>

              <TabsContent value="qr" className="space-y-4 text-center">
                <div className="inline-block rounded-lg border bg-background p-4">
                  <img
                    src={mfaData.qrCodeUrl}
                    alt={t('auth.qrCode')}
                    className="h-56 w-56"
                  />
                </div>
                <p className="text-sm text-muted-foreground">{t('auth.scanWithApp')}</p>
              </TabsContent>

              <TabsContent value="manual" className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {t('auth.setupKey')}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={mfaData.secret}
                      readOnly
                      className="flex-1 text-center font-mono"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      aria-label={t('common.copy')}
                      onClick={() => {
                        void navigator.clipboard?.writeText(mfaData.secret);
                        toast.success(t('auth.copiedToClipboard'));
                      }}
                    >
                      <CopyIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-center text-sm text-muted-foreground">
                  {t('auth.enterKeyManually')}
                </p>
              </TabsContent>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="mfa-code" className="block text-sm font-medium">
                    {t('auth.enterMfaCode')}
                  </label>
                  <Input
                    id="mfa-code"
                    type="text"
                    placeholder="000000"
                    error={errors.code?.message ? t(errors.code.message) : undefined}
                    icon={<ShieldIcon className="h-4 w-4" />}
                    {...register('code')}
                    disabled={enableMutation.isPending}
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    maxLength={6}
                    className="text-center font-mono text-2xl tracking-widest"
                    autoFocus
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  loading={enableMutation.isPending}
                >
                  {t('auth.verifyAndEnable')}
                </Button>
              </form>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'complete' && mfaData) {
    return (
      <div className="w-full">
        <AuthBrandHeader
          title={t('auth.mfaEnabled')}
          description={t('auth.mfaEnabledDescription')}
        />

        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="text-center">
              <CheckIcon className="mx-auto mb-2 h-14 w-14 text-success" />
            </div>

            <div className="rounded-lg border bg-destructive/5 p-4">
              <h3 className="mb-2 flex items-center gap-2 font-medium">
                <DangerIcon className="h-4 w-4 text-warning" />
                <span>{t('auth.backupCodesTitle')}</span>
              </h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t('auth.backupCodesDescription')}
              </p>
              <div className="mb-4 grid grid-cols-2 gap-2">
                {mfaData.backupCodes.map((code, index) => (
                  <div
                    key={index}
                    className={cn(
                      'flex items-center justify-between rounded border bg-background p-2 font-mono text-sm',
                      copiedCodes.has(index) && 'border-success bg-success/10'
                    )}
                  >
                    <span>{code}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => void copyCode(index)}
                      aria-label={t('common.copy')}
                    >
                      {copiedCodes.has(index) ? (
                        <CheckIcon className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <CopyIcon className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" onClick={() => void copyAllCodes()} className="w-full">
                <CopyIcon className="me-2 h-4 w-4" />
                <span>{t('auth.copyAllCodes')}</span>
              </Button>
            </div>

            <Button asChild className="w-full" size="lg">
              <Link to="/dashboard">{t('auth.continueToDashboard')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
