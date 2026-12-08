import { z } from 'zod';

export const appearanceSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  reducedMotion: z.boolean(),
});

export type AppearanceFormData = z.infer<typeof appearanceSchema>;

export const localizationSchema = z.object({
  language: z.string().min(1),
  timezone: z.string().min(1),
});

export type LocalizationFormData = z.infer<typeof localizationSchema>;

export type SettingsTab = 'appearance' | 'localization' | 'notifications' | 'privacy';
