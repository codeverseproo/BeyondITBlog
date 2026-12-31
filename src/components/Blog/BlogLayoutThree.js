import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

// Ruled index row: text on the left, a small thumb on the right.
// Used in pillar columns and category pages. The image is always lazy
// — no priority images anywhere except the homepage lead and the
// article hero. Hover: title gains a cobalt underline sweep.
const BlogLayoutThree = ({ blog }) => {
  return (
    <div className="group flex flex-row items-center justify-between text-dark dark:text-light py-5 border-b border-border w-full first:border-t">

      <div className="flex flex-col w-[65%] sm:w-[75%] pr-4 sm:pr-8">
        <Link href={`/categories/${slug(blog.tags[0])}`} prefetch={false} className="inline-block text-dark/70 dark:text-light/70 font-medium text-xs mb-2 hover:text-cobalt-text dark:hover:text-cobalt-text">
          {blog.tags[0]}
        </Link>
        <Link href={blog.url} prefetch={false} className="inline-block w-full">
          <h2 className="title-sweep font-mr font-semibold text-lg sm:text-2xl text-dark dark:text-light leading-snug tracking-tight">
            {blog.title}
          </h2>
          <p className="hidden sm:inline-block mt-2 text-dark/60 dark:text-light/60 text-base line-clamp-2">
            {blog.description}
          </p>
        </Link>

        <div className="flex items-center text-dark/60 dark:text-light/60 font-medium text-xs sm:text-sm mt-4">
          <span>
            {format(new Date(blog.publishedAt), "MMM dd")}
          </span>
          <span className="mx-2">•</span>
          <span>{blog.readingTime.text}</span>
        </div>
      </div>

      <Link href={blog.url} prefetch={false} className="w-[30%] sm:w-[20%] rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center bg-muted border border-border">
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt={blog.title}
          width={blog.image.width || 400}
          height={blog.image.height || 300}
          className="w-full h-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 30vw, 20vw"
        />
      </Link>
    </div>
  );
};

export default BlogLayoutThree;
