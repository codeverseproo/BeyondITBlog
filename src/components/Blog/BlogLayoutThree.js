import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

const BlogLayoutThree = ({ blog, priority = false }) => {
  return (
    <div className="group flex flex-row items-center justify-between text-dark dark:text-light py-5 border-b border-dark/10 dark:border-light/10 w-full transition-colors hover:bg-dark/5 dark:hover:bg-light/5 rounded-xl px-2 sm:px-4">

      <div className="flex flex-col w-[65%] sm:w-[75%] pr-4 sm:pr-8">
        <Link href={`/categories/${slug(blog.tags[0])}`} prefetch={false} className="inline-block uppercase text-dark/70 dark:text-light/70 font-medium text-xs tracking-wider mb-2 hover:text-accent dark:hover:text-accentDark">
          {blog.tags[0]}
        </Link>
        <Link href={blog.url} prefetch={false} className="inline-block w-full">
          <h2 className="font-bold text-lg sm:text-2xl text-dark dark:text-light leading-snug tracking-tight">
            {blog.title}
          </h2>
          <p className="hidden sm:inline-block mt-2 text-dark/60 dark:text-light/60 text-base line-clamp-2">
            {blog.description}
          </p>
        </Link>

        <div className="flex items-center text-dark/50 dark:text-light/50 font-medium text-xs sm:text-sm mt-4">
          <span className="capitalize">
            {format(new Date(blog.publishedAt), "MMM dd")}
          </span>
          <span className="mx-2">•</span>
          <span>{blog.readingTime.text}</span>
        </div>
      </div>

      <Link href={blog.url} prefetch={false} className="w-[30%] sm:w-[20%] rounded overflow-hidden flex-shrink-0 flex items-center justify-center bg-dark/5 dark:bg-light/5">
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt={blog.title}
          width={blog.image.width || 400}
          height={blog.image.height || 300}
          className="w-full h-auto object-contain group-hover:scale-105 transition-transform ease duration-500"
          sizes="(max-width: 640px) 30vw, 20vw"
          priority={priority}
        />
      </Link>
    </div>
  );
};

export default BlogLayoutThree;
