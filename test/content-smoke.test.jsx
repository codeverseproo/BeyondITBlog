import { describe, it, expect } from 'vitest';
import { existsSync } from 'fs';
import { join } from 'path';

describe('Content System Smoke Tests', () => {
  it('should have content config', () => {
    // Test the content config exists in source
    const configPath = join(process.cwd(), 'velite.config.js');
    expect(existsSync(configPath)).toBe(true);
  });

  it('should have content directory', () => {
    const contentDir = join(process.cwd(), 'content');
    expect(existsSync(contentDir)).toBe(true);
  });

  // Note: Velite generated content tests require build
  // Run `npm run build` first to generate .velite directory
  // Integration tests for generated content should be in separate file
});
