import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html', 'json-summary'],
      all: true, // CRITICAL: Measure ALL files
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'node_modules/**',
        '.next/**',
        '.velite/**',
        'test/**',
        'scripts/**',
        'content/**',
      ],
      thresholds: {
        // Updated 2026-08-27 by ratchet-coverage.js
        lines: 2,
        functions: 1,
        branches: 1,
        statements: 2,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
