// Image manifest helpers — Phase 13 (IMAGE-BACKEND-PLAN.md §3.2).
//
// The manifest is generated at build time by scripts/build-images.mjs
// (prebuild) and COMMITTED to git, so it always exists — in dev, in
// fresh clones, and in tests. It maps every unique image (registry id,
// first 12 chars of its SHA-256) to its prebuilt AVIF/WebP derivatives
// in public/_media/<id>/, plus post slugs to their banner ids.
//
// Posts reference image IDs, never file paths: a banner's source file
// lives once at content/blogs/<post>/banner.jpg; the derivatives are
// what browsers ever download.
import manifest from './media-manifest.json';

/** Widths served per render variant (subset of what the manifest holds). */
export const VARIANT_WIDTHS = {
  hero: [480, 768, 1200, 1600],
  cover: [480, 768, 1200],
  card: [480, 768],
  thumb: [192],
  inbody: [480, 768, 1200],
};

/** `sizes` per variant — must match the real layout (Phase 13 §3.4).
    Hero (article page): the article column is 8 of 12 grid columns
    inside max-w-[1200px] with px-8 and a 64px column gap, i.e.
    8 × ((1200 − 64 − 11 × 64) / 12) + 7 × 64 = 736px on desktop —
    measured 734px by PageSpeed Insights 1 Jan 2027 (its 1350px
    viewport minus scrollbar). The old `800px` made the browser pick
    the 1200w hero on desktop (PSI: "1200x675 file for displayed
    734x413"); 736px picks the 768w candidate. Below lg the article
    is a single full-width column, so the slot is the viewport minus
    the page padding (32px < sm, 48px sm–lg). */
export const SIZES = {
  hero: '(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 736px',
  cover: '(max-width: 1024px) 100vw, 1200px',
  card: '(max-width: 1024px) 50vw, 300px',
  thumb: '96px',
  thumbSm: '48px',
  inbody: '(max-width: 768px) 100vw, 720px',
};

export function getManifest() {
  return manifest;
}

export function getImageById(id) {
  if (!id) return null;
  return manifest?.byId?.[id] || null;
}

/** A post's banner entry, by post slug (registry `usedBy`). */
export function getPostImage(slug) {
  if (!slug) return null;
  const id = manifest?.bySlug?.[slug];
  return id ? getImageById(id) : null;
}

/** `srcset` string for one format, using only widths the manifest holds. */
export function srcsetFor(entry, format, widths) {
  if (!entry?.variants?.[format]) return '';
  return widths
    .filter((w) => entry.variants[format][String(w)])
    .map((w) => `${entry.variants[format][String(w)]} ${w}w`)
    .join(', ');
}

/** Largest available variant URL for one format (the <img> fallback src). */
export function fallbackSrc(entry, format, widths) {
  if (!entry?.variants?.[format]) return null;
  const available = widths.filter((w) => entry.variants[format][String(w)]);
  if (available.length === 0) return null;
  return entry.variants[format][String(available[available.length - 1])];
}

/** In-body image reference scheme: MDX image srcs are `media:<id>`. */
export function isMediaRef(src) {
  return typeof src === 'string' && src.startsWith('media:');
}

export function mediaIdFromRef(src) {
  return src.slice('media:'.length);
}
