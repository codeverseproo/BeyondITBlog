import { describe, it, expect } from 'vitest';
import {
  getImageById,
  getPostImage,
  srcsetFor,
  fallbackSrc,
  isMediaRef,
  mediaIdFromRef,
  VARIANT_WIDTHS,
  SIZES,
} from '@/src/lib/media';

const entry = {
  id: 'abc123def456',
  kind: 'banner',
  width: 1536,
  height: 1024,
  blur: 'data:image/webp;base64,xxx',
  color: '#39414c',
  variants: {
    avif: {
      480: '/_media/abc123def456/abc123def456-480.avif',
      768: '/_media/abc123def456/abc123def456-768.avif',
      1200: '/_media/abc123def456/abc123def456-1200.avif',
    },
    webp: {
      480: '/_media/abc123def456/abc123def456-480.webp',
      768: '/_media/abc123def456/abc123def456-768.webp',
      1200: '/_media/abc123def456/abc123def456-1200.webp',
    },
  },
  thumb: {
    avif: '/_media/abc123def456/abc123def456-thumb.avif',
    webp: '/_media/abc123def456/abc123def456-thumb.webp',
  },
};

describe('media manifest helpers (Phase 13)', () => {
  it('builds srcsets only from widths the manifest holds (never upscale)', () => {
    expect(srcsetFor(entry, 'avif', [480, 768, 1200, 1600])).toBe(
      '/_media/abc123def456/abc123def456-480.avif 480w, ' +
        '/_media/abc123def456/abc123def456-768.avif 768w, ' +
        '/_media/abc123def456/abc123def456-1200.avif 1200w'
    );
    expect(srcsetFor(entry, 'webp', [192])).toBe('');
    expect(srcsetFor(null, 'webp', [480])).toBe('');
  });

  it('falls back to the largest available variant for the <img> src', () => {
    expect(fallbackSrc(entry, 'webp', [480, 768, 1200, 1600])).toBe(
      '/_media/abc123def456/abc123def456-1200.webp'
    );
    expect(fallbackSrc(entry, 'avif', [192])).toBeNull();
    // The 192w thumb is a separate entry.thumb URL, not a variant —
    // the component must use it, not srcsetFor with [192].
    expect(entry.thumb.webp).toBe('/_media/abc123def456/abc123def456-thumb.webp');
    expect(entry.thumb.avif).toBe('/_media/abc123def456/abc123def456-thumb.avif');
  });

  it('recognises media: refs and extracts the id', () => {
    expect(isMediaRef('media:abc123def456')).toBe(true);
    expect(isMediaRef('https://ucarecdn.com/abc')).toBe(false);
    expect(isMediaRef('/blogs/banner.jpg')).toBe(false);
    expect(isMediaRef(null)).toBe(false);
    expect(mediaIdFromRef('media:abc123def456')).toBe('abc123def456');
  });

  it('variant widths never exceed the derivative set (thumb is 192w only)', () => {
    expect(VARIANT_WIDTHS.thumb).toEqual([192]);
    expect(VARIANT_WIDTHS.hero).toContain(1600);
    expect(VARIANT_WIDTHS.inbody).not.toContain(1600);
    for (const sizes of Object.values(SIZES)) {
      expect(typeof sizes).toBe('string');
      expect(sizes.length).toBeGreaterThan(0);
    }
  });

  it('resolves the real Guardrail banner from the committed manifest', () => {
    const guardrail = getPostImage('ai-security-guardrail-vulnerability');
    expect(guardrail).not.toBeNull();
    expect(guardrail.width).toBe(1376);
    expect(guardrail.height).toBe(768);
    expect(guardrail.blur.startsWith('data:image/webp;base64,')).toBe(true);
    expect(guardrail.variants.avif['1200']).toContain('/_media/');
    expect(getPostImage('no-such-slug')).toBeNull();
    expect(getImageById('aa4b9b8c16e9').id).toBe('aa4b9b8c16e9');
    expect(getImageById('no-such-id')).toBeNull();
  });
});
