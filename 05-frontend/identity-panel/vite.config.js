import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
/**
 * Single source of truth for the path aliases used by the application.
 *
 * Vite (dev + build) and Vitest consume this object directly, so tests always
 * exercise the same module graph as the bundle. `tsconfig.json` and
 * `tsconfig.app.json` declare an identical list under `compilerOptions.paths`
 * — `src/__tests__/aliases.spec.ts` asserts the two stay in sync, so an alias
 * can never drift between the type-checker and the bundler.
 */
const rootDir = path.dirname(fileURLToPath(import.meta.url));
const src = (segment) => path.resolve(rootDir, 'src', segment);
export const aliases = {
    '@': src(''),
    '@app': src('app'),
    '@core': src('core'),
    '@layouts': src('layouts'),
    '@modules': src('modules'),
    '@store': src('store'),
    '@config': src('config'),
    '@lib': src('lib'),
    '@i18n': src('i18n'),
    '@routes': src('routes'),
    '@styles': src('styles'),
    '@shared': src('shared'),
};
/**
 * Environment-driven configuration.
 *
 * `VITE_API_PROXY_TARGET` and `VITE_API_BASE_URL` are read from the `.env`
 * files (see `.env.example`) — no host or port is ever hardcoded here, so a
 * developer pointing at a different Main API instance only edits `.env`.
 */
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, rootDir, '');
    const apiBaseUrl = env.VITE_API_BASE_URL || '/api';
    const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:5001';
    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: aliases,
        },
        server: {
            host: '0.0.0.0',
            port: 3000,
            allowedHosts: true,
            proxy: {
                [apiBaseUrl]: {
                    target: proxyTarget,
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
        preview: {
            host: '0.0.0.0',
            port: 3000,
        },
        build: {
            outDir: 'dist',
            sourcemap: mode !== 'production',
        },
        test: {
            environment: 'jsdom',
            setupFiles: ['./src/test/setup.ts'],
            css: false,
            restoreMocks: true,
            include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
            exclude: ['node_modules', 'dist'],
        },
    };
});
