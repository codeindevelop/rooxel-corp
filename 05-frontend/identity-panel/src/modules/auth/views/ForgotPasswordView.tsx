'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { ArrowLeftIcon, MailIcon, UserIdIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { usePasswordRecovery } from '../hooks/use-password-recovery';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function ForgotPasswordView() {
  const { t } = useTranslation();
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const { requestResetMutation } = usePasswordRecovery();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await requestResetMutation.mutateAsync(data);
      setIsSubmitted(true);
      toast.success(t('auth.resetEmailSent'), { description: t('auth.checkYourEmail') });
    } catch (error) {
      const msg = isApiError(error)
        ? error.firstMessage
        : error instanceof Error
          ? error.message
          : t('auth.resetFailed');
      toast.error(t('errors.error'), { description: msg });
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-full">
        <Card>
          <CardHeader className="text-center">
            <MailIcon className="mx-auto mb-4 h-12 w-12 text-success" />
            <CardTitle>{t('auth.resetEmailSent')}</CardTitle>
            <CardDescription>{t('auth.checkYourEmailDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full" asChild>
              <Link to="/signin">
                <ArrowLeftIcon className="me-2 h-4 w-4 rtl:rotate-180" />
                {t('auth.backToSignIn')}
              </Link>
            </Button>
            <Button className="w-full" onClick={() => setIsSubmitted(false)}>
              {t('auth.resendEmail')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.forgotPassword')}
        description={t('auth.forgotPasswordDescription')}
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="forgot-identifier">{t('auth.identifierLabel')}</Label>
              <Input
                id="forgot-identifier"
                type="text"
                placeholder={t('auth.enterIdentifier')}
                error={
                  errors.identifier?.message ? t(errors.identifier.message) : undefined
                }
                icon={<UserIdIcon className="h-4 w-4" />}
                {...register('identifier')}
                disabled={requestResetMutation.isPending}
                autoComplete="username"
                autoFocus
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={requestResetMutation.isPending}
            >
              {t('auth.sendResetLink')}
            </Button>
          </form>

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
