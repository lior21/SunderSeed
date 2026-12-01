import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Test-only config. Kept separate from vite.config.ts so the production build
// plugins (single-file bundle, node polyfills) don't run during tests.
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify('0.0.0-test'),
    __REPO_PREFIX__: JSON.stringify('lior21-sunderseed'),
    __FAVICON_BASE64__: JSON.stringify(''),
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // The SLIP-39 single-word correction scan is O(20 x 1024); keep headroom
    // for slower CI runners.
    testTimeout: 15000,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx',
        'src/prerender.tsx',
        'src/vite-env.d.ts',
        'src/test/**',
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
      ],
    },
  },
});
