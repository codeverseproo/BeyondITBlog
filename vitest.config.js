import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.js'],
    exclude: [
      '**/node_modules/**',
      '**/.agents/**',
      '**/.claude/**',
      '**/dist/**',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      exclude: [
        'node_modules/',
        '.next/',
        '.velite/',
        'test/',
        '**/*.test.{js,jsx}',
        '**/*.spec.{js,jsx}',
        'scripts/',
      ],
      thresholds: {
        lines: 60,
        functions: 60,
        branches: 50,
        statements: 60,
      },
    },
  },
  resolve: {
    // Merge fix: this alias used to map '@' to ./src, while jsconfig
    // (and Next) map '@/*' to ./* — so source files importing
    // '@/src/config/ads.config' resolved under Vitest to the nonexistent
    // './src/src/config/ads.config' and every ad-component test file
    // failed to load. '@' now maps to the repo root, exactly like
    // jsconfig; the test files' '@/components/...' imports were updated
    // to '@/src/components/...' to match.
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
