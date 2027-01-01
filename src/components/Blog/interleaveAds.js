import React from "react";
import InArticleAd from "../ads/InArticleAd";
import { adsConfig } from "@/src/config/ads.config";

// Phase 14: server-rendered in-article ads (0 CLS). This module is
// deliberately plain JS with no JSX syntax, so it can be unit-tested
// without pulling in the MDX compilation chain (MdxContent imports
// .js files that contain JSX, which Vitest cannot parse).
//
// It interleaves <InArticleAd> elements into an MDX body's top-level
// children: one slot after every `paragraphInterval`-th top-level
// <p>, up to `maxSlotsPerArticle`, only when the body has at least
// `minParagraphs` top-level paragraphs. The cadence comes from
// adsConfig.inArticleInjection — the same 6-paragraph / max-2
// cadence the deleted AdInjector applied client-side (MutationObserver
// + setTimeout + createPortal into document.createElement'd divs),
// now deterministic in the initial HTML.

/**
 * Pure function of its inputs (exported for tests).
 */
export function interleaveInArticleAds(children, injection = adsConfig.inArticleInjection) {
  const kids = React.Children.toArray(children);
  if (!injection?.enabled) return kids;
  const interval = injection?.paragraphInterval || 6;
  const max = injection?.maxSlotsPerArticle ?? 2;
  const minParagraphs = injection?.minParagraphs || 0;

  const pTotal = kids.filter(
    (child) => React.isValidElement(child) && child.type === "p"
  ).length;
  if (pTotal < minParagraphs || max <= 0) return kids;

  let pCount = 0;
  let ads = 0;
  const out = [];
  for (const child of kids) {
    out.push(child);
    if (ads < max && React.isValidElement(child) && child.type === "p") {
      pCount += 1;
      if (pCount % interval === 0) {
        ads += 1;
        out.push(
          React.createElement(InArticleAd, {
            key: `server-in-article-ad-${ads}`,
            index: 100 + ads,
          })
        );
      }
    }
  }
  return out;
}

/** True when the MDX body already places its own <AdSlot> (which
    renders as InArticleAd) among its top-level children — those posts
    keep their author-placed slots and get no interleaved ones. */
export function hasAuthorPlacedAd(children) {
  return React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === InArticleAd
  );
}
