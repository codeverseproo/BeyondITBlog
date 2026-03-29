import * as runtime from 'react/jsx-runtime'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import AdManagerDisplay from '../ads/AdManagerDisplay'

import ChapterNavigation from '../ChapterNavigation/ChapterNavigation'
import JsonLd from './JsonLd'

const CurrentTaxSavingsCalculator = dynamic(() => import('../algoviz/finance/CurrentTaxSavingsCalculator'), { ssr: false })
const TaxBracketAnalysisTool = dynamic(() => import('../algoviz/finance/TaxBracketAnalysisTool'), { ssr: false })
const RetirementContributionPlanner = dynamic(() => import('../algoviz/finance/RetirementContributionPlanner'), { ssr: false })
import Blockquote from '../MDX/Blockquote'

const sharedComponents = {
  blockquote: Blockquote,
  h1: (props) => <h2 {...props} />,

  Image: (props) => (
    <div className="flex justify-center">
      <Image {...props} sizes={props.sizes || '100vw'} />
    </div>
  ),
  img: (props) => (
    <span className="flex justify-center my-6" style={{ display: 'flex' }}>
      <img
        {...props}
        loading={props.loading || 'lazy'}
        decoding="async"
        className="rounded-lg shadow-md max-w-full h-auto"
      />
    </span>
  ),
  AdSlot: AdManagerDisplay,
  SubscriptionComponent: () => null,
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
