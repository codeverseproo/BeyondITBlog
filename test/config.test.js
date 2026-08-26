import { describe, it, expect } from 'vitest';

describe('Configuration Smoke Tests', () => {
  it('should have package.json with required scripts', async () => {
    const fs = await import('fs');
    const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
    expect(pkg.scripts.build).toBeDefined();
    expect(pkg.scripts.dev).toBeDefined();
  });

  it('should have valid vitest config', async () => {
    const config = await import('../vitest.config.js');
    expect(config.default).toBeDefined();
  });
});
