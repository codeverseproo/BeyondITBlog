import {blogs} from "@/.velite/generated";
import HomeCoverSection from "../components/Home/HomeCoverSection";
import FeaturedPosts from "../components/Home/FeaturedPosts";
import RecentPosts from "../components/Home/RecentPosts";
import CategoryPosts from '../components/Home/CategoryPosts'; // New

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center">
      <script async data-uid="eca3573820" src="https://beyondit.kit.com/eca3573820/index.js"></script>
      <HomeCoverSection blogs={blogs} />
      <FeaturedPosts blogs={blogs} />
      <CategoryPosts blogs={blogs} tag="technology" title="Technology Posts" limit={3} />
      <CategoryPosts blogs={blogs} tag="productivity" title="Productivity Posts" limit={3} />
      <RecentPosts blogs={blogs} />
    </main>
  )
}
