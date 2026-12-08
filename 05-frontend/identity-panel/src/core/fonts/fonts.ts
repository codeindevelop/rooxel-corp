import estedadVariableWoff2 from '@/core/assets/fonts/estedad/Estedad[KSHD,wght].woff2';
import sfUiThinWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-thin.woff';
import sfUiThinOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-thin.otf';
import sfUiUltralightWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-ultralight.woff';
import sfUiUltralightOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-ultralight.otf';
import sfUiLightWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-light.woff';
import sfUiLightOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-light.otf';
import sfUiMediumWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-medium.woff';
import sfUiMediumOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-medium.otf';
import sfUiSemiboldWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-semibold.woff';
import sfUiSemiboldOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-semibold.otf';
import sfUiBoldWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-bold.woff';
import sfUiBoldOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-bold.otf';
import sfUiHeavyWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-heavy.woff';
import sfUiHeavyOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-heavy.otf';
import sfUiBlackWoff from '@/core/assets/fonts/sf-ui/sf-ui-display-black.woff';
import sfUiBlackOtf from '@/core/assets/fonts/sf-ui/sf-ui-display-black.otf';
import { getLocaleDirection, type SupportedLocale } from '@/i18n';

export interface FontDefinition {
  family: string;
  weight: number;
  style: 'normal' | 'italic';
  display: 'auto' | 'block' | 'swap' | 'fallback' | 'optional';
  variable?: boolean;
  localPaths?: {
    woff2?: string;
    woff?: string;
    otf?: string;
    ttf?: string;
  };
}

/**
 * Estedad Variable Font (RTL - Persian/Arabic/Kurdish)
 * Uses actual bundled asset from src/core/assets/fonts/estedad/
 */
export const estedadFont: FontDefinition = {
  family: 'Estedad Variable',
  weight: 400,
  style: 'normal',
  display: 'swap',
  variable: true,
  localPaths: {
    woff2: estedadVariableWoff2,
  },
};

/**
 * SF UI Display Font Weights (LTR - Latin and other scripts)
 * Uses actual bundled .woff and .otf assets from src/core/assets/fonts/sf-ui/
 */
export const sfUiFonts: FontDefinition[] = [
  {
    family: 'SF UI Display',
    weight: 100,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiThinWoff, otf: sfUiThinOtf },
  },
  {
    family: 'SF UI Display',
    weight: 200,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiUltralightWoff, otf: sfUiUltralightOtf },
  },
  {
    family: 'SF UI Display',
    weight: 300,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiLightWoff, otf: sfUiLightOtf },
  },
  {
    family: 'SF UI Display',
    weight: 400,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiMediumWoff, otf: sfUiMediumOtf },
  },
  {
    family: 'SF UI Display',
    weight: 500,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiMediumWoff, otf: sfUiMediumOtf },
  },
  {
    family: 'SF UI Display',
    weight: 600,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiSemiboldWoff, otf: sfUiSemiboldOtf },
  },
  {
    family: 'SF UI Display',
    weight: 700,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiBoldWoff, otf: sfUiBoldOtf },
  },
  {
    family: 'SF UI Display',
    weight: 800,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiHeavyWoff, otf: sfUiHeavyOtf },
  },
  {
    family: 'SF UI Display',
    weight: 900,
    style: 'normal',
    display: 'swap',
    localPaths: { woff: sfUiBlackWoff, otf: sfUiBlackOtf },
  },
];

export const fontFamilies = {
  rtl: {
    sans: "'Estedad Variable', system-ui, sans-serif",
    heading: "'Estedad Variable', system-ui, sans-serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  ltr: {
    sans: "'SF UI Display', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    heading: "'SF UI Display', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
} as const;

export function getFontFamilyForLocale(locale: SupportedLocale): {
  sans: string;
  heading: string;
  mono: string;
} {
  const direction = getLocaleDirection(locale);
  return direction === 'rtl' ? fontFamilies.rtl : fontFamilies.ltr;
}

export function generateFontFaceCSS(): string {
  const fonts = [estedadFont, ...sfUiFonts];

  return fonts
    .map((font) => {
      const sources: string[] = [];

      if (font.localPaths?.woff2) {
        sources.push(`url('${font.localPaths.woff2}') format('woff2')`);
      }
      if (font.localPaths?.woff) {
        sources.push(`url('${font.localPaths.woff}') format('woff')`);
      }
      if (font.localPaths?.otf) {
        sources.push(`url('${font.localPaths.otf}') format('opentype')`);
      }
      if (font.localPaths?.ttf) {
        sources.push(`url('${font.localPaths.ttf}') format('truetype')`);
      }

      if (sources.length === 0) return '';

      const weight = font.variable ? '100 900' : font.weight.toString();

      return `@font-face {
  font-family: '${font.family}';
  src: ${sources.join(',\n       ')};
  font-weight: ${weight};
  font-style: ${font.style};
  font-display: ${font.display};
}`;
    })
    .filter(Boolean)
    .join('\n\n');
}

export function generateFontCSSVariables(): string {
  return `:root {
  --font-sans-ltr: ${fontFamilies.ltr.sans};
  --font-heading-ltr: ${fontFamilies.ltr.heading};
  --font-mono-ltr: ${fontFamilies.ltr.mono};
  --font-sans-rtl: ${fontFamilies.rtl.sans};
  --font-heading-rtl: ${fontFamilies.rtl.heading};
  --font-mono-rtl: ${fontFamilies.rtl.mono};
}`;
}

export function generateDirectionalFontCSS(): string {
  return `:root,
[dir="ltr"] {
  --font-sans: var(--font-sans-ltr);
  --font-heading: var(--font-heading-ltr);
  --font-mono: var(--font-mono-ltr);
}

[dir="rtl"] {
  --font-sans: var(--font-sans-rtl);
  --font-heading: var(--font-heading-rtl);
  --font-mono: var(--font-mono-rtl);
}`;
}