import { beforeEach, describe, expect, it } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import fs from 'node:fs';
import path from 'node:path';
import i18n, { getLocaleDirection, supportedLocales, type SupportedLocale } from '@/i18n';
import { LocaleProvider, ThemeProvider } from '@/app/providers';
import { FontProvider } from '@/core/fonts/FontProvider';
import { useAuthStore, useUIStore } from '@/store';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenKeys(v as Record<string, unknown>, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

describe('15-locale i18n parity, RTL/LTR direction, typography, and theme providers', () => {
  beforeEach(async () => {
    useAuthStore.getState().clearSession();
    useUIStore.getState().setTheme('system');
    useUIStore.getState().setReducedMotion(false);
    document.documentElement.classList.remove('dark', 'reduced-motion');
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
    await i18n.changeLanguage('en');
  });

  it('ships all 15 required locales with 100% key parity and real non-English translations', () => {
    const expectedCodes: SupportedLocale[] = [
      'fa',
      'en',
      'de',
      'fr',
      'es',
      'ar',
      'ru',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
      'az',
      'ku',
      'pt',
    ];

    expect(supportedLocales.map((l) => l.code).sort()).toEqual([...expectedCodes].sort());

    const localesDir = path.resolve(process.cwd(), 'src/i18n/locales');
    const enJson = JSON.parse(fs.readFileSync(path.join(localesDir, 'en.json'), 'utf8'));
    const enFlat = flattenKeys(enJson);
    const enKeys = Object.keys(enFlat).sort();

    for (const code of expectedCodes) {
      const json = JSON.parse(fs.readFileSync(path.join(localesDir, `${code}.json`), 'utf8'));
      const flat = flattenKeys(json);
      const keys = Object.keys(flat).sort();

      expect(keys, `locale ${code} keys mismatch`).toEqual(enKeys);
      for (const k of keys) {
        expect(typeof flat[k], `locale ${code} key ${k} must be string`).toBe('string');
        expect((flat[k] as string).trim().length, `locale ${code} key ${k} empty`).toBeGreaterThan(0);
      }

      if (code !== 'en') {
        expect(flat['auth.signIn']).not.toBe(enFlat['auth.signIn']);
        expect(flat['navigation.profile']).not.toBe(enFlat['navigation.profile']);
      }
    }
  });

  it('updates documentElement lang, dir, and font CSS variables dynamically across RTL and LTR locales', async () => {
    expect(getLocaleDirection('fa')).toBe('rtl');
    expect(getLocaleDirection('ar')).toBe('rtl');
    expect(getLocaleDirection('ku')).toBe('rtl');
    expect(getLocaleDirection('en')).toBe('ltr');
    expect(getLocaleDirection('de')).toBe('ltr');

    render(
      <I18nextProvider i18n={i18n}>
        <LocaleProvider>
          <FontProvider>
            <div>Locale Host</div>
          </FontProvider>
        </LocaleProvider>
      </I18nextProvider>
    );

    await i18n.changeLanguage('fa');
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('fa');
      expect(document.documentElement.dir).toBe('rtl');
      expect(document.documentElement.style.getPropertyValue('--font-sans')).toContain(
        'Estedad Variable'
      );
    });

    await i18n.changeLanguage('de');
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('de');
      expect(document.documentElement.dir).toBe('ltr');
      expect(document.documentElement.style.getPropertyValue('--font-sans')).toContain(
        'SF UI Display'
      );
    });
  });

  it('applies dark theme and reduced-motion classes via ThemeProvider', async () => {
    render(
      <ThemeProvider>
        <div>Theme Host</div>
      </ThemeProvider>
    );

    useUIStore.getState().setTheme('dark');
    useUIStore.getState().setReducedMotion(true);

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.classList.contains('reduced-motion')).toBe(true);
      expect(document.documentElement.style.colorScheme).toBe('dark');
    });

    useUIStore.getState().setTheme('light');
    useUIStore.getState().setReducedMotion(false);

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.documentElement.classList.contains('reduced-motion')).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe('light');
    });
  });
});
