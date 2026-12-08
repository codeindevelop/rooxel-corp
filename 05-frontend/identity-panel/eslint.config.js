import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import solarIconsConvention from './eslint-solar-icons.js'

/**
 * The custom Solar Icons rule is a single rule object that reports three
 * message ids (`barrelImport`, `incorrectSuffix`, `missingIconSuffix`), so it
 * is registered as ONE rule named `solar-icons/convention` — registering the
 * rule object itself as the plugin body is what previously made ESLint fail
 * with `Could not find "barrel-import" in plugin "solar-icons"`.
 */
const solarIconsPlugin = {
  meta: {
    name: 'solar-icons',
    version: '1.0.0',
  },
  rules: {
    convention: solarIconsConvention,
  },
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'node_modules']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'solar-icons': solarIconsPlugin,
    },
    rules: {
      'solar-icons/convention': 'error',
    },
  },
])
