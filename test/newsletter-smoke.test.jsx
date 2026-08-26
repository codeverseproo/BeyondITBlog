import { describe, it, expect, vi } from 'vitest';

describe('Newsletter Integration Smoke Tests', () => {
  it('should have beehiiv library', async () => {
    const module = await import('@/lib/beehiiv');
    expect(module.subscribeToNewsletter || module.default).toBeDefined();
  });

  it('should have newsletter route handler', async () => {
    // API routes are tested via integration tests
    // This is a file existence check
    const fs = await import('fs');
    const path = await import('path');
    const routePath = path.join(process.cwd(), 'src/app/api/newsletter/route.js');
    expect(fs.existsSync(routePath)).toBe(true);
  });
});
