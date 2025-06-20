import {blogs} from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";
import HomeCoverSection from "../components/Home/HomeCoverSection";
import FeaturedPosts from "../components/Home/FeaturedPosts";
import RecentPosts from "../components/Home/RecentPosts";
import CategoryPosts from '../components/Home/CategoryPosts'; // New
import SubscriptionComponent from '../components/Home/SubscriptionComponent';



export default function Home() {
  const sortedBlogs = sortBlogs(blogs);

  const excludedUrls = sortedBlogs.slice(0, 10).map(blog => blog.url);
  return (
    <main className="flex flex-col items-center justify-center">
      <HomeCoverSection blogs={blogs} />
      <FeaturedPosts blogs={blogs} />
      <SubscriptionComponent /> {/* Add this line */}

      <RecentPosts blogs={blogs} />
      <CategoryPosts blogs={blogs} tag="technology" title="Technology Posts" limit={3} exclude={excludedUrls} />
      <CategoryPosts blogs={blogs} tag="dsa" title="Learn DSA" limit={3} exclude={excludedUrls} />
      <CategoryPosts blogs={blogs} tag="Productivity" title="Productivity Posts" limit={3} exclude={excludedUrls} />


    </main>
  )
}
