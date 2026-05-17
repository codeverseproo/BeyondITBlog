// components/Home/CategoryPosts.js
import React from "react";
import BlogLayoutThree from "../Blog/BlogLayoutThree";
import { slug } from "@/src/utils/slug";
import Link from "next/link";
import { sortBlogs } from "@/src/utils";

const CategoryPosts = ({ blogs, tag, title, limit = 3, exclude = [] }) => {
  const tagSlug = slug(tag);

  const filtered = blogs
    .filter(
      (blog) =>
        blog.tags.some((t) => slug(t) === tagSlug) &&
        !exclude.includes(blog.url)
    )


  if (filtered.length === 0) return null;

  const sortedBlogs = sortBlogs(filtered).slice(0, limit);;

  return (
    <section className="w-full px-4 sm:px-0 flex flex-col text-dark dark:text-light">
      <div className="w-full flex items-center justify-between border-b pb-3 border-dark/10 dark:border-light/10 mb-6">
        <h2 className="font-bold capitalize text-lg md:text-xl text-dark dark:text-light">
          {title}
        </h2>

        <Link
          href={`/categories/${tagSlug}`}
          className="font-medium text-dark/50 dark:text-light/50 hover:text-dark dark:hover:text-light transition-colors text-sm"
        >
          See All
        </Link>
      </div>

      <div className="flex flex-col w-full">
        {sortedBlogs.map((blog, index) => (
          <BlogLayoutThree key={index} blog={blog} priority={index < 3} />
        ))}
      </div>
    </section>
  );
};

export default CategoryPosts;

