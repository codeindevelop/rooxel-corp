import { describe, expect, it } from 'vitest';

import { aliases } from '../../vite.config';
import tsconfigApp from '../../tsconfig.app.json';
import tsconfigRoot from '../../tsconfig.json';

/**
 * Guards the alias contract between the bundler and the type-checker.
 *
 * Vite/Vitest resolve modules through `vite.config.ts` while `tsc` resolves
 * them through `tsconfig*.json` `paths`. If the two lists disagree the build
 * can succeed while type-checking resolves a different file (or fails with a
 * confusing "cannot find module"). This test fails the moment they drift.
 */

type PathsMap = Record<string, string[]>;
type CompilerOptions = { paths?: PathsMap; baseUrl?: string };

const appCompilerOptions = tsconfigApp.compilerOptions as CompilerOptions;
const rootCompilerOptions = tsconfigRoot.compilerOptions as CompilerOptions;

/** All aliases live under `<project>/src`, so the project root is derivable. */
const projectRoot = aliases['@'].replace(/[/\\]src$/, '');

/** Convert a bundler alias key (`@app`) to its tsconfig form (`@app/*`). */
const asTsconfigKey = (alias: string) => (alias === '@' ? '@/*' : `${alias}/*`);

/** Convert an absolute alias target to the relative `paths` form tsc requires. */
const asTsconfigValue = (absolute: string) =>
  `./${absolute.slice(projectRoot.length + 1).replace(/\\/g, '/')}/*`;

const expectedPaths = (): PathsMap =>
  Object.fromEntries(
    Object.entries(aliases).map(([alias, value]) => [
      asTsconfigKey(alias),
      [asTsconfigValue(value as string)],
    ])
  );

describe('path aliases', () => {
  it('declares every bundler alias in tsconfig.app.json', () => {
    const paths = appCompilerOptions.paths ?? {};
    for (const alias of Object.keys(aliases)) {
      const key = asTsconfigKey(alias);
      expect(paths[key], `missing tsconfig.app.json paths entry "${key}"`).toBeDefined();
    }
  });

  it('keeps tsconfig.app.json paths in sync with the vite aliases', () => {
    expect(appCompilerOptions.paths).toEqual(expectedPaths());
  });

  it('keeps the root tsconfig paths in sync with the vite aliases', () => {
    expect(rootCompilerOptions.paths).toEqual(expectedPaths());
  });

  it('never declares a deprecated baseUrl', () => {
    expect(appCompilerOptions.baseUrl).toBeUndefined();
    expect(rootCompilerOptions.baseUrl).toBeUndefined();
  });

  it('declares no alias that is not under src/', () => {
    for (const value of Object.values(aliases) as string[]) {
      expect(value.startsWith(`${projectRoot}/src`)).toBe(true);
    }
  });
});
