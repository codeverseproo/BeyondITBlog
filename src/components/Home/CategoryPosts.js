// components/Home/CategoryPosts.js
import React from "react";
import BlogLayoutThree from "../Blog/BlogLayoutThree";
import { slug } from "github-slugger";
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
    <section className="w-full mt-16 sm:mt-24 md:mt-32 px-5 sm:px-10 md:px-24 sxl:px-32 flex flex-col items-center justify-center">
      <div className="w-full flex justify-between">
        <h2 className="w-fit font-bold capitalize text-2xl md:text-4xl text-dark dark:text-light">
          {title}
        </h2>

        <Link
          href={`/categories/${tagSlug}`}
          className="inline-block font-medium text-accent dark:text-accentDark underline underline-offset-2 text-base md:text-lg"
        >
          view all
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-10">
        {sortedBlogs.map((blog, index) => (
          <article key={index} className="col-span-1">
            <BlogLayoutThree blog={blog} />
          </article>
        ))}
      </div>
    </section>
  );
};

export default CategoryPosts;

