import * as runtime from 'react/jsx-runtime'
import React from 'react'
import Image from 'next/image'
import InArticleAd from '../ads/InArticleAd'
import ChapterNavigation from '../ChapterNavigation/ChapterNavigation'
import JsonLd from './JsonLd'
import NewsletterCta from '../MDX/NewsletterCta'
import {
  CurrentTaxSavingsCalculator,
  TaxBracketAnalysisTool,
  RetirementContributionPlanner,
} from '../algoviz/FinanceWidgets'
import Blockquote from '../MDX/Blockquote'
import CopyCodeButton from './CopyCodeButton'

const PreWithCopy = ({ children, ...props }) => {
  return (
    <div className="relative group">
      <pre {...props}>{children}</pre>
      <CopyCodeButton />
    </div>
  )
}

const sharedComponents = {
  blockquote: Blockquote,
  h1: (props) => <h2 {...props} />,
  pre: PreWithCopy,

  Image: ({ alt = "", sizes, ...props }) => (
    <div className="flex justify-center my-6">
      <Image {...props} alt={alt} sizes={sizes || "(max-width: 1024px) 100vw, 700px"} />
    </div>
  ),
  img: ({ alt = "", loading, className = "", ...props }) => (
    <span className="flex justify-center my-6">
      <img
        {...props}
        alt={alt}
        loading={loading || 'lazy'}
        decoding="async"
        className={`rounded-lg shadow-md max-w-full h-auto ${className}`}
      />
    </span>
  ),
  AdSlot: InArticleAd,
  SubscriptionComponent: NewsletterCta,
  JsonLd,

  ChapterNavigation,
  CurrentTaxSavingsCalculator,
  TaxBracketAnalysisTool,
  RetirementContributionPlanner,
}

const useMDXComponent = (code) => {
  const fn = new Function(code)
  return fn({ ...runtime }).default
}

const MDXContent = ({ code, components, ...props }) => {
  const Component = useMDXComponent(code)
  return <Component components={{ ...sharedComponents, ...components }} {...props} />
}

export default MDXContent
