import * as runtime from 'react/jsx-runtime'
import Image from 'next/image'
import AdSlot from '../../components/ads/adplus/AdSlot'
import SubscriptionComponent from '../Home/SubscriptionComponent';
import ChapterNavigation from '../ChapterNavigation/ChapterNavigation';
import CurrentTaxSavingsCalculator from '../algoviz/finance/CurrentTaxSavingsCalculator';
import TaxBracketAnalysisTool from '../algoviz/finance/TaxBracketAnalysisTool';
import RetirementContributionPlanner from '../algoviz/finance/RetirementContributionPlanner';

const sharedComponents = {
  Image: (props) => (
    <div className="flex justify-center">
      <Image {...props} />
    </div>
  ),
  img: (props) => (
    <span className="flex justify-center my-6" style={{ display: 'flex' }}>
      <img {...props} className="rounded-lg shadow-md max-w-full h-auto" />
    </span>
  ),
  AdSlot: AdSlot,
  SubscriptionComponent: SubscriptionComponent,
  ChapterNavigation: ChapterNavigation,
  CurrentTaxSavingsCalculator: CurrentTaxSavingsCalculator,
  TaxBracketAnalysisTool: TaxBracketAnalysisTool,
  RetirementContributionPlanner: RetirementContributionPlanner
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
