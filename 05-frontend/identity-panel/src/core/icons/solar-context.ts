import * as React from 'react';

export interface SolarConfig {
  /** Default icon size */
  size?: number | string;
  /** Default stroke width */
  strokeWidth?: number | string;
  /** Default color */
  color?: string;
  /** Default style (line-duotone is mandatory) */
  style?: 'line-duotone';
}

export const defaultSolarConfig: SolarConfig = {
  size: 24,
  strokeWidth: 1.5,
  style: 'line-duotone',
  color: 'currentColor',
};

export const SolarContext = React.createContext<SolarConfig>(defaultSolarConfig);

export function useSolarConfig(): SolarConfig {
  return React.useContext(SolarContext);
}
