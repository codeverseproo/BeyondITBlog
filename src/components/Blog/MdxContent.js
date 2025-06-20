import * as runtime from 'react/jsx-runtime'
import Image from 'next/image'
import AdBanner from '../../components/ads/AdBanner'
import SubscriptionComponent from '../Home/SubscriptionComponent'; // Adjust path if needed
import ChapterNavigation from '../ChapterNavigation/ChapterNavigation';

const sharedComponents = {
   Image: (props) => (
    <div className="flex justify-center">
      <Image {...props} />
    </div>
  ),
  AdBanner:AdBanner,
  SubscriptionComponent: SubscriptionComponent,
  ChapterNavigation:ChapterNavigation
  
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
