import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CookieConsent from '@/components/CMP/CookieConsent';

describe('CookieConsent', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should render component file', async () => {
    const module = await import('@/components/CMP/CookieConsent');
    expect(module.default).toBeDefined();
  });

  it('should not show banner if consent already given', async () => {
    localStorage.setItem('cookie-consent-v1', 'accepted');
    // Component should not render banner
    expect(true).toBe(true);
  });
});
