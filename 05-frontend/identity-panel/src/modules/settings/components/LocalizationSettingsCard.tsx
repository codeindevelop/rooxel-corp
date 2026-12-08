'use client';

import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Label } from '@/core/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/core/ui/select';
import { GlobeIcon, SaveIcon } from '@/core/icons';
import { supportedLocales } from '@/i18n';
import { useAuthStore } from '@/store';
import { SETTINGS_TIMEZONES } from '../constants/settings.constants';
import { useUpdateLocalization } from '../hooks/use-settings';
import { localizationSchema, type LocalizationFormData } from '../types/settings.types';

export function LocalizationSettingsCard() {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const updateLocalization = useUpdateLocalization();

  const resolvedTimezone =
    user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const form = useForm<LocalizationFormData>({
    resolver: zodResolver(localizationSchema),
    defaultValues: {
      language: user?.locale || i18n.language || 'en',
      timezone: resolvedTimezone,
    },
  });

  React.useEffect(() => {
    if (user) {
      form.reset({
        language: user.locale || i18n.language || 'en',
        timezone: user.timezone || 'UTC',
      });
    }
  }, [user, i18n.language, form]);

  const onSubmit = (data: LocalizationFormData) => {
    updateLocalization.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GlobeIcon className="h-5 w-5" aria-hidden />
          {t('settings.language')}
        </CardTitle>
        <CardDescription>{t('settings.languageDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="settings-language">{t('settings.preferredLanguage')}</Label>
            <Controller
              control={form.control}
              name="language"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={updateLocalization.isPending}
                >
                  <SelectTrigger id="settings-language">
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
            <Label htmlFor="settings-timezone">{t('settings.timezone')}</Label>
            <Controller
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={updateLocalization.isPending}
                >
                  <SelectTrigger id="settings-timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SETTINGS_TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <p className="text-sm text-muted-foreground">
              {t('settings.currentTimezone')}: {Intl.DateTimeFormat().resolvedOptions().timeZone}
            </p>
          </div>

          <Button
            type="submit"
            className="w-full sm:w-auto"
            loading={updateLocalization.isPending}
          >
            <SaveIcon className="me-2 h-4 w-4" aria-hidden />
            {t('settings.savePreferences')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
