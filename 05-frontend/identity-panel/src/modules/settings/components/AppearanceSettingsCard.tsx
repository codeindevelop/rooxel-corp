'use client';

import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { Switch } from '@/core/ui/switch';
import {
  CheckIcon,
  MonitorIcon,
  MoonIcon,
  PaletteIcon,
  SaveIcon,
  SunIcon,
} from '@/core/icons';
import { cn } from '@/core/utils/cn';
import type { ThemeMode } from '@/store';
import { useAppearanceSettings } from '../hooks/use-settings';
import { appearanceSchema, type AppearanceFormData } from '../types/settings.types';

export function AppearanceSettingsCard() {
  const { t } = useTranslation();
  const { theme, reducedMotion, saveAppearance } = useAppearanceSettings();

  const form = useForm<AppearanceFormData>({
    resolver: zodResolver(appearanceSchema),
    defaultValues: {
      theme,
      reducedMotion,
    },
  });

  React.useEffect(() => {
    form.reset({ theme, reducedMotion });
  }, [theme, reducedMotion, form]);

  const selectedTheme = useWatch({ control: form.control, name: 'theme' });
  const isReducedMotion = useWatch({ control: form.control, name: 'reducedMotion' });

  const themes: Array<{
    id: ThemeMode;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    previewClass: string;
  }> = [
    {
      id: 'light',
      label: t('settings.light'),
      Icon: SunIcon,
      previewClass: 'bg-white text-zinc-900 border border-border',
    },
    {
      id: 'dark',
      label: t('settings.dark'),
      Icon: MoonIcon,
      previewClass: 'bg-zinc-900 text-zinc-100 border border-zinc-800',
    },
    {
      id: 'system',
      label: t('settings.system'),
      Icon: MonitorIcon,
      previewClass: 'bg-gradient-to-br from-white to-zinc-900 text-foreground border border-border',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PaletteIcon className="h-5 w-5" aria-hidden />
          {t('settings.theme')}
        </CardTitle>
        <CardDescription>{t('settings.themeDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(saveAppearance)} className="space-y-6">
          <div className="space-y-2">
            <Label>{t('settings.colorTheme')}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {themes.map((item) => {
                const isActive = selectedTheme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      form.setValue('theme', item.id, { shouldDirty: true, shouldValidate: true })
                    }
                    aria-pressed={isActive}
                    className={cn(
                      'relative p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2',
                      isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    )}
                  >
                    <div
                      className={cn(
                        'w-12 h-12 rounded-lg flex items-center justify-center',
                        item.previewClass
                      )}
                    >
                      <item.Icon className="h-5 w-5" aria-hidden />
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                    {isActive && (
                      <CheckIcon className="absolute top-2 end-2 h-4 w-4 text-primary" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <Label htmlFor="settings-reduced-motion">{t('settings.reducedMotion')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('settings.reducedMotionDescription')}
              </p>
            </div>
            <Switch
              id="settings-reduced-motion"
              checked={Boolean(isReducedMotion)}
              onCheckedChange={(checked) =>
                form.setValue('reducedMotion', checked, { shouldDirty: true })
              }
            />
          </div>

          <p className="text-xs text-muted-foreground">{t('settings.browserLocalNotice')}</p>

          <Button type="submit" className="w-full sm:w-auto">
            <SaveIcon className="me-2 h-4 w-4" aria-hidden />
            {t('settings.savePreferences')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
