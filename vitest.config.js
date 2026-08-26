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
      reporter: ['text', 'lcov', 'html'],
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
        // Phase 2: Baseline thresholds (smoke tests only)
        // Phase 3+ will increase to 20%+
        lines: 1,
        functions: 0,
        branches: 0,
        statements: 1,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
