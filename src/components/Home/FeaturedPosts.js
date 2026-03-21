import { sortBlogs } from "@/src/utils";
import React from "react";
import BlogLayoutThree from "../Blog/BlogLayoutThree";

const FeaturedPosts = ({ blogs }) => {
  const sortedBlogs = sortBlogs(blogs);
  return (
    <section className="w-full mt-16 sm:mt-24 px-4 sm:px-0 flex flex-col items-center justify-center">
      <div className="w-full flex items-center justify-between border-b pb-4 border-dark/10 dark:border-light/10 mb-8">
        <h2 className="font-bold capitalize text-xl md:text-2xl text-dark dark:text-light">
          Featured
        </h2>
      </div>

      <div className="flex flex-col w-full">
        <BlogLayoutThree blog={sortedBlogs[0]} />
        <BlogLayoutThree blog={sortedBlogs[1]} />
        <BlogLayoutThree blog={sortedBlogs[2]} />
      </div>
    </section>
  );
};

export default FeaturedPosts;
