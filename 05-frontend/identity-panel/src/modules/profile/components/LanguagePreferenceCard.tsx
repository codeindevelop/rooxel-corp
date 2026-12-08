'use client';

import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Label } from '@/core/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/core/ui/select';
import { GlobeIcon } from '@/core/icons';
import { supportedLocales } from '@/i18n';
import { PROFILE_TIMEZONES } from '../constants/profile.constants';
import type { ProfileFormData } from '../types/profile.types';

interface LanguagePreferenceCardProps {
  control: Control<ProfileFormData>;
  disabled?: boolean;
}

export function LanguagePreferenceCard({ control, disabled }: LanguagePreferenceCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GlobeIcon className="h-5 w-5" aria-hidden />
          {t('profile.languagePreference')}
        </CardTitle>
        <CardDescription>{t('profile.languagePreferenceDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-locale">{t('settings.preferredLanguage')}</Label>
            <Controller
              control={control}
              name="locale"
              render={({ field }) => (
                <Select
                  value={field.value || 'en'}
                  onValueChange={field.onChange}
                  disabled={disabled}
                >
                  <SelectTrigger id="profile-locale">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {supportedLocales.map((locale) => (
                      <SelectItem key={locale.code} value={locale.code}>
                        <span className="flex items-center gap-2">
                          <span>{locale.nativeName}</span>
                          <span className="text-muted-foreground">({locale.name})</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-timezone">{t('settings.timezone')}</Label>
            <Controller
              control={control}
              name="timezone"
              render={({ field }) => (
                <Select
                  value={field.value || 'UTC'}
                  onValueChange={field.onChange}
                  disabled={disabled}
                >
                  <SelectTrigger id="profile-timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFILE_TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
