'use client';

import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { GithubIcon, LinkIcon, LinkedinIcon, TwitterIcon } from '@/core/icons';
import type { ProfileFormData } from '../types/profile.types';

interface SocialLinksFormProps {
  register: UseFormRegister<ProfileFormData>;
  errors: FieldErrors<ProfileFormData>;
  disabled?: boolean;
}

export function SocialLinksForm({ register, errors, disabled }: SocialLinksFormProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LinkIcon className="h-5 w-5" aria-hidden />
          {t('profile.socialLinks')}
        </CardTitle>
        <CardDescription>{t('profile.socialLinksDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-twitter">{t('profile.twitter')}</Label>
            <Input
              id="profile-twitter"
              placeholder="@username"
              error={errors.twitter?.message ? t(errors.twitter.message) : undefined}
              icon={<TwitterIcon className="h-4 w-4" aria-hidden />}
              {...register('twitter')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-linkedin">{t('profile.linkedin')}</Label>
            <Input
              id="profile-linkedin"
              placeholder="username"
              error={errors.linkedin?.message ? t(errors.linkedin.message) : undefined}
              icon={<LinkedinIcon className="h-4 w-4" aria-hidden />}
              {...register('linkedin')}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-github">{t('profile.github')}</Label>
            <Input
              id="profile-github"
              placeholder="username"
              error={errors.github?.message ? t(errors.github.message) : undefined}
              icon={<GithubIcon className="h-4 w-4" aria-hidden />}
              {...register('github')}
              disabled={disabled}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
