'use client';

import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { CheckIcon, DangerIcon, MailIcon } from '@/core/icons';
import type { ProfileFormData } from '../types/profile.types';

interface ContactInformationCardProps {
  register: UseFormRegister<ProfileFormData>;
  errors: FieldErrors<ProfileFormData>;
  email?: string | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  onResendVerification: () => void;
  isResending: boolean;
  disabled?: boolean;
}

export function ContactInformationCard({
  register,
  errors,
  email,
  emailVerified,
  phoneVerified,
  onResendVerification,
  isResending,
  disabled,
}: ContactInformationCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MailIcon className="h-5 w-5" aria-hidden />
          {t('profile.contactInfo')}
        </CardTitle>
        <CardDescription>{t('profile.contactInfoDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="profile-email">{t('auth.email')}</Label>
          <Input
            id="profile-email"
            type="email"
            value={email || ''}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">{t('profile.emailCannotChange')}</p>
          {emailVerified ? (
            <Badge variant="secondary" className="gap-1 inline-flex">
              <CheckIcon className="h-3 w-3" aria-hidden />
              {t('account.emailVerified')}
            </Badge>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <DangerIcon className="h-3 w-3" aria-hidden />
                {t('account.emailNotVerified')}
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResendVerification}
                loading={isResending}
              >
                {t('auth.resendEmail')}
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-phoneNumber">{t('profile.phoneNumber')}</Label>
          <Input
            id="profile-phoneNumber"
            type="tel"
            placeholder={t('profile.enterPhoneNumber')}
            error={errors.phoneNumber?.message ? t(errors.phoneNumber.message) : undefined}
            {...register('phoneNumber')}
            disabled={disabled}
          />
          {phoneVerified ? (
            <Badge variant="secondary" className="gap-1 inline-flex">
              <CheckIcon className="h-3 w-3" aria-hidden />
              {t('account.phoneVerified')}
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1">
              <DangerIcon className="h-3 w-3" aria-hidden />
              {t('account.phoneNotVerified')}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
