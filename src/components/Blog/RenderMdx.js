// Server component (deliberately NO "use client"): the compiled MDX
// component is evaluated with new Function() on the server only (see
// MdxContent). The browser never runs that code — it receives
// rendered HTML + RSC payload — so the CSP correctly has no
// 'unsafe-eval'. Previously RenderMdx was "use client", so the
// browser tried to eval every article body and hydration threw
// EvalError on every article page. See DIAG-ARTICLE-CRASH.md.
//
// Phase 14: the old AdInjector is gone. It injected in-article ads
// with a MutationObserver + 150ms setTimeout (+1500ms fallback) +
// createPortal into divs created with document.createElement and
// inserted after the 6th/12th paragraph — i.e. brand-new 250px-tall
// boxes appearing in the article body AFTER first paint, pushing
// everything below them down. That is a first-party layout shift by
// construction, and a prime suspect for the 0.934 CLS PageSpeed
// Insights reported on the Idea 02 page (1 Jan 2027).
//
// In-article ads are now server-rendered at fixed positions: this
// file calls the compiled MDX component to get its element tree and
// interleaves <InArticleAd> elements after every Nth top-level
// paragraph (cadence from adsConfig.inArticleInjection — the same
// 6-paragraph / max-2 cadence AdInjector used, now deterministic at
// build time). The slots are in the initial HTML with their reserved
// min-height (InArticleAd), so a late GPT fill can only grow the
// slot, never push content down. Posts that already place <AdSlot>
// in their MDX (41 posts) keep their author-placed slots and get no
// interleaved ones.
import React from 'react'
import { getMdxComponent, sharedComponents } from './MdxContent'

import ChapterNavigation from '../ChapterNavigation/ChapterNavigation';
import { interleaveInArticleAds, hasAuthorPlacedAd } from './interleaveAds';
import { adsConfig } from '@/src/config/ads.config';


const mdxComponents = {
  // Add any custom components here

  ChapterNavigation: ChapterNavigation
}

const RenderMdx = ({ blog }) => {
  // The compiled MDX component is a pure function of its props (no
  // hooks — it only calls the jsx runtime), so calling it here during
  // the server render to get its element tree is safe, and lets us
  // interleave the ad slots server-side instead of injecting them
  // in the browser after paint.
  const MDXComponent = getMdxComponent(blog.body);
  const tree = MDXComponent({
    components: { ...sharedComponents, ...mdxComponents },
  });
  const children = React.Children.toArray(tree?.props?.children ?? []);
  const injection = adsConfig.inArticleInjection;
  const withAds =
    injection?.enabled && !hasAuthorPlacedAd(children)
      ? interleaveInArticleAds(children, injection)
      : children;
  const body = React.isValidElement(tree)
    ? React.cloneElement(tree, {}, withAds)
    : <>{withAds}</>;

  return (
    // Prose scale lives in globals.css (.prose overrides): 18px/1.75
    // body, ~65ch measure (set by the parent), Newsreader headings.
    // Phase 7: NO drop cap. The first-letter drop cap broke the first
    // paragraph of every article whose body opens with a tagline
    // ("** U nderstand the Paradox..." — a giant "U" and literal
    // asterisks, because the cap applied to the `**` markdown). The
    // body opens with a clean paragraph now.
    <div className='col-span-1 lg:col-span-8 font-in prose max-w-none w-full mx-auto leading-relaxed text-foreground
    dark:prose-invert'>

      {body}

    </div>
  )
}

export default RenderMdx
