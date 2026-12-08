'use client';

import * as React from 'react';
import { useUIStore } from '@/store';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useUIStore((state) => state.theme);
  const reducedMotion = useUIStore((state) => state.reducedMotion);

  React.useEffect(() => {
    const root = document.documentElement;
    const media =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const applyTheme = () => {
      const resolvedDark =
        theme === 'dark' || (theme === 'system' && Boolean(media?.matches));
      root.classList.toggle('dark', resolvedDark);
      root.style.colorScheme = resolvedDark ? 'dark' : 'light';
    };

    applyTheme();
    if (theme === 'system' && media) {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [theme]);

  React.useEffect(() => {
    const root = document.documentElement;
    const media =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const applyMotion = () => {
      const shouldReduce = reducedMotion || Boolean(media?.matches);
      root.classList.toggle('reduced-motion', shouldReduce);
    };

    applyMotion();
    if (media) {
      media.addEventListener('change', applyMotion);
      return () => media.removeEventListener('change', applyMotion);
    }
    return undefined;
  }, [reducedMotion]);

  return <>{children}</>;
}
