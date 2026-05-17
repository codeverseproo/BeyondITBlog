import { sortBlogs } from "@/src/utils";
import Link from "next/link";
import React from "react";
import BlogLayoutThree from "../Blog/BlogLayoutThree";

const LatestWriting = ({ blogs }) => {
  const sortedBlogs = sortBlogs(blogs);
  // Show only 3 latest posts, not 12
  const latest = sortedBlogs.slice(3, 6);

  return (
    <section className="w-full px-4 sm:px-0 flex flex-col">
      <div className="w-full flex items-center justify-between border-b pb-3 border-dark/10 dark:border-light/10 mb-6">
        <h2 className="font-bold capitalize text-lg md:text-xl text-dark dark:text-light">
          Latest Writing
        </h2>
        <Link
          href="/categories/all"
          className="font-medium text-dark/50 dark:text-light/50 hover:text-dark dark:hover:text-light transition-colors text-sm"
        >
          See All
        </Link>
      </div>

      <div className="flex flex-col w-full">
        {latest.map((blog, index) => (
          <BlogLayoutThree key={index} blog={blog} priority={false} />
        ))}
      </div>
    </section>
  );
};

export default LatestWriting;
