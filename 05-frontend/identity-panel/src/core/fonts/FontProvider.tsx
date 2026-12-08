'use client';

import * as React from 'react';
import {
  generateFontFaceCSS,
  generateFontCSSVariables,
  generateDirectionalFontCSS,
  getFontFamilyForLocale,
} from './fonts';
import { FontContext, type FontContextValue } from './font-context';
import { getLocaleDirection, type SupportedLocale } from '@/i18n';

interface FontProviderProps {
  children: React.ReactNode;
  initialLocale?: SupportedLocale;
}

export function FontProvider({ children, initialLocale = 'en' }: FontProviderProps) {
  const [currentLocale, setCurrentLocale] = React.useState<SupportedLocale>(initialLocale);
  const [isLoaded, setIsLoaded] = React.useState(
    () => !(typeof document !== 'undefined' && 'fonts' in document)
  );

  React.useEffect(() => {
    const handleLocaleChange = (event: Event) => {
      const customEvent = event as CustomEvent<SupportedLocale>;
      if (customEvent.detail) {
        setCurrentLocale(customEvent.detail);
      }
    };

    window.addEventListener('rooxel:locale-change', handleLocaleChange);
    return () => window.removeEventListener('rooxel:locale-change', handleLocaleChange);
  }, []);

  const fontCSS = React.useMemo(
    () =>
      [generateFontFaceCSS(), generateFontCSSVariables(), generateDirectionalFontCSS()].join('\n\n'),
    []
  );

  React.useEffect(() => {
    const styleId = 'rooxel-fonts';
    let styleElement = document.getElementById(styleId) as HTMLStyleElement | null;

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }

    styleElement.textContent = fontCSS;

    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) {
            setIsLoaded(true);
            document.documentElement.classList.add('fonts-loaded');
          }
        })
        .catch(() => {
          if (!cancelled) setIsLoaded(true);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [fontCSS]);

  React.useEffect(() => {
    const direction = getLocaleDirection(currentLocale);
    const families = getFontFamilyForLocale(currentLocale);
    document.documentElement.dir = direction;
    document.documentElement.lang = currentLocale;
    document.documentElement.style.setProperty('--font-sans', families.sans);
    document.documentElement.style.setProperty('--font-heading', families.heading);
    document.documentElement.style.setProperty('--font-mono', families.mono);
  }, [currentLocale]);

  const contextValue = React.useMemo<FontContextValue>(
    () => ({
      currentLocale,
      setLocale: setCurrentLocale,
      isLoaded,
    }),
    [currentLocale, isLoaded]
  );

  return <FontContext.Provider value={contextValue}>{children}</FontContext.Provider>;
}