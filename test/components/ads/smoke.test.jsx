import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';

// Test that ad component files exist and can be imported
describe('Ad Component Smoke Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should have HeaderAd component file', async () => {
    const module = await import('@/components/ads/HeaderAd');
    expect(module.default).toBeDefined();
  });

  it('should have InArticleAd component file', async () => {
    const module = await import('@/components/ads/InArticleAd');
    expect(module.default).toBeDefined();
  });

  it('should have SidebarAd component file', async () => {
    const module = await import('@/components/ads/SidebarAd');
    expect(module.default).toBeDefined();
  });

  it('should have GoogleAdProvider component file', async () => {
    const module = await import('@/components/ads/GoogleAdProvider');
    expect(module.default || module.GoogleAdProvider).toBeDefined();
  });

  it('should have FirstPartyData component file', async () => {
    const module = await import('@/components/ads/FirstPartyData');
    expect(module.default || module.FirstPartyData).toBeDefined();
  });
});
