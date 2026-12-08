import * as React from 'react';
import type { SupportedLocale } from '@/i18n';

export interface FontContextValue {
  currentLocale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  isLoaded: boolean;
}

export const FontContext = React.createContext<FontContextValue>({
  currentLocale: 'en',
  setLocale: () => {},
  isLoaded: false,
});

export function useFonts(): FontContextValue {
  return React.useContext(FontContext);
}
