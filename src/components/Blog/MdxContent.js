import * as runtime from 'react/jsx-runtime'
import React from 'react'
import Image from 'next/image'
import InArticleAd from '../ads/InArticleAd'
import OptimizedImage from './OptimizedImage'
import { isMediaRef, mediaIdFromRef } from '@/src/lib/media'

import ChapterNavigation from '../ChapterNavigation/ChapterNavigation'
import JsonLd from './JsonLd'

// Phase 14: the calculators load through CalculatorSlot (client
// component, dynamic + ssr:false) — see that file. Importing them
// with dynamic() here, in this server component, put framer-motion
// in every article page's client manifest even when the post renders
// no calculator.
import CalculatorSlot from './CalculatorSlot'
import Blockquote from '../MDX/Blockquote'
import { LayerDiagram, FlowDiagram, DuelDiagram } from './Diagram'

import CopyCodeButton from './CopyCodeButton'

const PreWithCopy = ({ children, ...props }) => {
  return (
    <div className="relative group">
      <pre {...props}>
        {children}
      </pre>
      <CopyCodeButton />
    </div>
  )
}

const sharedComponents = {
  blockquote: Blockquote,
  h1: (props) => <h2 {...props} />,
  pre: PreWithCopy,

  // In-body images (Phase 13): MDX refs are `media:<id>` (see
  // scripts/localise-remote-images.mjs) and resolve to prebuilt
  // AVIF/WebP derivatives via the manifest — lazy, fixed aspect, blur
  // placeholder, no runtime optimisation. Anything else keeps the
  // legacy rendering; check-images.mjs fails the build if a remote
  // image URL remains in any post.
  Image: (props) => {
    if (isMediaRef(props.src)) {
      return (
        <div className="flex justify-center">
          <OptimizedImage
            imageId={mediaIdFromRef(props.src)}
            variant="inbody"
            alt={props.alt || ''}
            className="rounded-lg border border-border bg-muted max-w-full h-auto"
          />
        </div>
      );
    }
    return (
      <div className="flex justify-center">
        <Image {...props} sizes={props.sizes || '100vw'} />
      </div>
    );
  },
  img: (props) => {
    if (isMediaRef(props.src)) {
      return (
        <span className="flex justify-center my-6" style={{ display: 'flex' }}>
          <OptimizedImage
            imageId={mediaIdFromRef(props.src)}
            variant="inbody"
            alt={props.alt || ''}
            className="rounded-lg border border-border bg-muted max-w-full h-auto"
          />
        </span>
      );
    }
    return (
      <span className="flex justify-center my-6" style={{ display: 'flex' }}>
        <img
          {...props}
          loading={props.loading || 'lazy'}
          decoding="async"
          className="rounded-lg border border-border bg-muted max-w-full h-auto"
        />
      </span>
    );
  },
  AdSlot: InArticleAd,
  SubscriptionComponent: () => null,
  JsonLd,

  ChapterNavigation,
  // Phase 14: the MDX names resolve to CalculatorSlot, which lazy-loads
  // the real calculator (and framer-motion) only when rendered.
  CurrentTaxSavingsCalculator: (props) => (
    <CalculatorSlot name="CurrentTaxSavingsCalculator" {...props} />
  ),
  TaxBracketAnalysisTool: (props) => (
    <CalculatorSlot name="TaxBracketAnalysisTool" {...props} />
  ),
  RetirementContributionPlanner: (props) => (
    <CalculatorSlot name="RetirementContributionPlanner" {...props} />
  ),
  // Real diagrams (src/components/Blog/Diagram.js). ASCII box-drawing
  // in ```text fences renders as a <pre>, not a diagram — never again.
  LayerDiagram,
  FlowDiagram,
  DuelDiagram,
}

// SERVER-ONLY: this file must never be imported by a client component.
// Velite compiles MDX to JS code; `new Function(code)` evaluates it on
// Node during prerender / RSC render, where there is no CSP. The browser
// never runs this code — it receives rendered HTML + RSC payload — so the
// CSP correctly has no 'unsafe-eval'. Previously RenderMdx was "use client",
// so the browser tried to eval every article body and hydration threw
// EvalError on every article page. See DIAG-ARTICLE-CRASH.md.
export { sharedComponents };

const useMDXComponent = (code) => {
  const fn = new Function(code)
  return fn({ ...runtime }).default
}

// Phase 14: RenderMdx calls the compiled MDX component as a plain
// function to get its element tree, then interleaves server-rendered
// ad slots into it (see RenderMdx). The compiled component is a pure
// function of its props (no hooks), so calling it during the server
// render is safe.
export { useMDXComponent as getMdxComponent };

const MDXContent = ({ code, components, ...props }) => {
  const Component = useMDXComponent(code)
  return <Component components={{ ...sharedComponents, ...components }} {...props} />
}

export default MDXContent
