'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { EyeClosedIcon, EyeIcon, LockIcon } from '@/core/icons';
import { useChangePassword } from '../hooks/use-security';
import { passwordChangeSchema, type PasswordChangeFormData } from '../types/security.types';

export function PasswordChangeCard() {
  const { t } = useTranslation();
  const changePassword = useChangePassword();
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNext, setShowNext] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordChangeFormData>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: PasswordChangeFormData) => {
    changePassword.mutate(
      { currentPassword: data.currentPassword, newPassword: data.newPassword },
      { onSuccess: () => reset() }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LockIcon className="h-5 w-5" aria-hidden />
          {t('security.changePassword')}
        </CardTitle>
        <CardDescription>{t('security.changePasswordDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="security-current-password">{t('security.currentPassword')}</Label>
            <div className="relative">
              <Input
                id="security-current-password"
                type={showCurrent ? 'text' : 'password'}
                placeholder={t('auth.enterPassword')}
                error={
                  errors.currentPassword?.message
                    ? t(errors.currentPassword.message)
                    : undefined
                }
                {...register('currentPassword')}
                disabled={changePassword.isPending}
                autoComplete="current-password"
                className="pe-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute end-1.5 top-1.5"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {showCurrent ? <EyeClosedIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="security-new-password">{t('security.newPassword')}</Label>
            <div className="relative">
              <Input
                id="security-new-password"
                type={showNext ? 'text' : 'password'}
                placeholder={t('security.enterNewPassword')}
                error={errors.newPassword?.message ? t(errors.newPassword.message) : undefined}
                {...register('newPassword')}
                disabled={changePassword.isPending}
                autoComplete="new-password"
                className="pe-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute end-1.5 top-1.5"
                onClick={() => setShowNext((prev) => !prev)}
                aria-label={showNext ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {showNext ? <EyeClosedIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{t('security.passwordRequirements')}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="security-confirm-password">{t('security.confirmNewPassword')}</Label>
            <div className="relative">
              <Input
                id="security-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                placeholder={t('security.confirmNewPassword')}
                error={
                  errors.confirmPassword?.message
                    ? t(errors.confirmPassword.message)
                    : undefined
                }
                {...register('confirmPassword')}
                disabled={changePassword.isPending}
                autoComplete="new-password"
                className="pe-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute end-1.5 top-1.5"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {showConfirm ? <EyeClosedIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <Button type="submit" loading={changePassword.isPending} className="w-full sm:w-auto">
            {t('security.updatePassword')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
