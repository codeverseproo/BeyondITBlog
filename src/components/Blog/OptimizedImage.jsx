// Prebuilt-derivative image — Phase 13 (IMAGE-BACKEND-PLAN.md §3.2).
//
// Renders a banner / in-body image from the build-time derivatives in
// public/_media/<id>/ (see scripts/build-images.mjs). NO runtime
// next/image optimisation: the browser gets a plain <picture> with
// AVIF + WebP srcsets, so there is zero Sharp work per request and no
// cold-cache LCP penalty on a fresh deploy.
//
// Resolution: by `imageId`, or by post `slug` / `blog.slug` (manifest
// bySlug). Falls back to legacy next/image (Velite JPEG in
// public/blogs/) when the manifest has no entry — dev without prebuild,
// or a banner added after the last manifest generation. The
// check-images guard fails the build if any published post lacks a
// manifest entry, so the fallback never fires in production.
//
// `variant` picks the widths + sizes: hero (article hero, the only
// priority image on the article route), cover (homepage / hub cover,
// the only priority image on those routes), card (BackIssues tiles),
// thumb (96px / 48px rows), inbody (images inside article bodies).
// Exactly ONE priority image per page — the guard enforces it.
import Image from 'next/image';
import {
  getImageById,
  getPostImage,
  srcsetFor,
  fallbackSrc,
  VARIANT_WIDTHS,
  SIZES,
} from '@/src/lib/media';

export default function OptimizedImage({
  blog,
  slug,
  imageId,
  alt,
  variant = 'card',
  sizes,
  priority = false,
  fetchPriority,
  className,
  style,
  width,
  height,
  ...rest
}) {
  const entry =
    (imageId ? getImageById(imageId) : null) || getPostImage(slug || blog?.slug);

  if (!entry) {
    // Legacy fallback: Velite JPEG via next/image. Kept so dev works
    // before prebuild runs and new banners render before their first
    // derivative pass. Production is guarded: check-images.mjs fails
    // the build when a published post has no manifest entry.
    const src = blog?.image?.src;
    if (!src) return null;
    return (
      <Image
        src={src}
        alt={alt || ''}
        width={width || blog.image.width || 1200}
        height={height || blog.image.height || 675}
        placeholder="blur"
        blurDataURL={blog.image.blurDataURL}
        sizes={sizes || SIZES[variant] || SIZES.card}
        priority={priority}
        fetchPriority={fetchPriority}
        className={className}
        style={style}
        {...rest}
      />
    );
  }

  const widths = VARIANT_WIDTHS[variant] || VARIANT_WIDTHS.card;
  const resolvedSizes = sizes || SIZES[variant] || SIZES.card;
  // The 192w thumb lives in entry.thumb, not in entry.variants —
  // srcsetFor(entry, format, [192]) would find nothing and the <img>
  // would render with src={null}. A single-URL srcset (no width
  // descriptor) is valid: the thumb has exactly one candidate.
  const isThumb = variant === 'thumb';
  const avifSrcSet = isThumb ? entry.thumb?.avif || '' : srcsetFor(entry, 'avif', widths);
  const webpSrcSet = isThumb ? entry.thumb?.webp || '' : srcsetFor(entry, 'webp', widths);
  const fallback = isThumb ? entry.thumb?.webp || null : fallbackSrc(entry, 'webp', widths);
  const loading = priority ? 'eager' : 'lazy';

  return (
    <>
      {priority && (
        <link
          rel="preload"
          as="image"
          imageSrcSet={avifSrcSet}
          imageSizes={resolvedSizes}
          fetchPriority="high"
        />
      )}
      {/* display:contents lets the <img> take the parent's layout
          directly, so existing wrappers (aspect boxes, rounded frames)
          keep working exactly as they did with next/image. */}
      <picture style={{ display: 'contents' }}>
        {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={resolvedSizes} />}
        {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={resolvedSizes} />}
        <img
          src={fallback}
          srcSet={webpSrcSet || undefined}
          sizes={resolvedSizes}
          alt={alt || ''}
          width={entry.width}
          height={entry.height}
          loading={loading}
          decoding="async"
          fetchPriority={priority ? 'high' : fetchPriority}
          className={className}
          style={{
            backgroundImage: entry.blur ? `url(${entry.blur})` : undefined,
            backgroundSize: 'cover',
            ...style,
          }}
          {...rest}
        />
      </picture>
    </>
  );
}
