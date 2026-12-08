'use client';

import * as React from 'react';
import { Link, useSearchParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { ArrowLeftIcon, LockIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { usePasswordRecovery } from '../hooks/use-password-recovery';
import { resetPasswordSchema, type ResetPasswordFormData } from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { PasswordField } from '../components/PasswordField';

export function ResetPasswordView() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const token = searchParams.get('token');
  const { confirmResetMutation } = usePasswordRecovery();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token || '',
      password: '',
      confirmPassword: '',
    },
  });

  const watchedPassword = useWatch({ control, name: 'password' });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!data.token) {
      toast.error(t('errors.error'), { description: t('auth.invalidToken') });
      return;
    }
    try {
      await confirmResetMutation.mutateAsync(data);
      setIsSubmitted(true);
      toast.success(t('auth.passwordResetSuccess'));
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
            <LockIcon className="mx-auto mb-4 h-12 w-12 text-success" />
            <CardTitle>{t('auth.passwordResetSuccess')}</CardTitle>
            <CardDescription>{t('auth.passwordChangedDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" asChild>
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

  if (!token) {
    return (
      <div className="w-full">
        <Card>
          <CardHeader className="text-center">
            <LockIcon className="mx-auto mb-4 h-12 w-12 text-destructive" />
            <CardTitle>{t('auth.invalidToken')}</CardTitle>
            <CardDescription>{t('auth.invalidTokenDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" asChild>
              <Link to="/forgot-password">
                <ArrowLeftIcon className="me-2 h-4 w-4 rtl:rotate-180" />
                {t('auth.requestNewLink')}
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
        title={t('auth.resetPassword')}
        description={t('auth.resetPasswordDescription')}
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <PasswordField
              id="reset-password"
              label={t('auth.newPassword')}
              placeholder={t('auth.enterPassword')}
              currentValue={watchedPassword || ''}
              showStrength
              showGenerator
              onGeneratePassword={(generated) => {
                setValue('password', generated, { shouldValidate: true });
                setValue('confirmPassword', generated, { shouldValidate: true });
              }}
              error={errors.password?.message ? t(errors.password.message) : undefined}
              disabled={confirmResetMutation.isPending}
              autoComplete="new-password"
              {...register('password')}
            />

            <PasswordField
              id="reset-confirmPassword"
              label={t('auth.confirmNewPassword')}
              placeholder={t('auth.enterPassword')}
              error={
                errors.confirmPassword?.message ? t(errors.confirmPassword.message) : undefined
              }
              disabled={confirmResetMutation.isPending}
              autoComplete="new-password"
              {...register('confirmPassword')}
            />

            <input type="hidden" {...register('token')} />

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={confirmResetMutation.isPending}
            >
              {t('auth.resetPassword')}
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
