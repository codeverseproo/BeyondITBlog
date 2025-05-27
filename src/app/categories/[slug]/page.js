// pages/index.js or app/page.js
import { blogs as allBlogs } from "@/.velite/generated";
import { slug } from "github-slugger";
import { sortBlogs } from "@/src/utils";

import HomeCoverSection from "@/src/components/Home/HomeCoverSection";
import FeaturedPosts from "@/src/components/Home/FeaturedPosts";
import CategoryPosts from "@/src/components/Home/CategoryPosts";
import RecentPosts from "@/src/components/Home/RecentPosts";

export default function Home() {
  const sortedBlogs = sortBlogs(allBlogs.filter(blog => blog.isPublished));

  const coverBlog = sortedBlogs[0];
  const featuredBlogs = sortedBlogs.slice(1, 4);

  const techBlogs = sortedBlogs.filter(blog =>
    blog.tags.some(tag => slug(tag) === "technology")
  ).slice(0, 3);

  const prodBlogs = sortedBlogs.filter(blog =>
    blog.tags.some(tag => slug(tag) === "productivity")
  ).slice(0, 3);

  const shownUrls = new Set([
    coverBlog.url,
    ...featuredBlogs.map(b => b.url),
    ...techBlogs.map(b => b.url),
    ...prodBlogs.map(b => b.url),
  ]);

  const recentBlogs = sortedBlogs.filter(blog => !shownUrls.has(blog.url));

  return (
    <>
      <HomeCoverSection blogs={sortedBlogs} />
      <FeaturedPosts blogs={sortedBlogs} />
      <CategoryPosts blogs={sortedBlogs} tag="productivity" title="Productivity Posts" limit={3} />
      <CategoryPosts blogs={sortedBlogs} tag="technology" title="Technology Posts" limit={3} />

      <RecentPosts blogs={recentBlogs} />
    </>
  );
}

