'use client';

import * as React from 'react';
import { SolarContext, defaultSolarConfig, type SolarConfig } from './solar-context';

interface SolarProviderProps {
  children: React.ReactNode;
  config?: Partial<SolarConfig>;
}

export function SolarProvider({ children, config = {} }: SolarProviderProps) {
  const mergedConfig = React.useMemo<SolarConfig>(
    () => ({
      ...defaultSolarConfig,
      ...config,
      style: 'line-duotone',
    }),
    [config]
  );

  return (
    <SolarContext.Provider value={mergedConfig}>
      {children}
    </SolarContext.Provider>
  );
}