import { sortBlogs } from "@/src/utils";
import React from "react";
import BlogLayoutThree from "../Blog/BlogLayoutThree";

const FeaturedPosts = ({ blogs }) => {
  const sortedBlogs = sortBlogs(blogs);
  return (
    <div className="flex flex-col w-full">
      <BlogLayoutThree blog={sortedBlogs[0]} priority={false} />
      <BlogLayoutThree blog={sortedBlogs[1]} />
      <BlogLayoutThree blog={sortedBlogs[2]} />
    </div>
  );
};

export default FeaturedPosts;
