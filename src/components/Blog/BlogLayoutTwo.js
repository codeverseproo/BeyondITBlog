import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const BlogLayoutTwo = ({ blog }) => {
  return (
    <div className="group grid grid-cols-12 gap-4 sm:gap-6 items-center text-dark dark:text-light">
      <Link
        href={blog.url}
        className=" col-span-12  lg:col-span-4 h-full rounded-xl overflow-hidden"
      >
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt={blog.title}
          width={blog.image.width}
          height={blog.image.height}
          className="aspect-[4/3] sm:aspect-square w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform ease duration-500"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </Link>

      <div className="col-span-12  lg:col-span-8 w-full flex flex-col justify-center">
        <span className="inline-block w-full uppercase text-accent dark:text-accentDark font-semibold text-xs sm:text-sm tracking-wider mb-1">
          {blog.tags[0]}
        </span>
        <Link href={blog.url} className="inline-block my-1">
          <h2 className="font-bold capitalize text-lg sm:text-xl md:text-2xl text-dark dark:text-light leading-snug">
            <span className="hover:underline underline-offset-4 decoration-2 decoration-dark/50 dark:decoration-light/50 transition-all duration-300">
              {blog.title}
            </span>

          </h2>
        </Link>

        <span className="inline-block w-full capitalize text-dark/60 dark:text-light/60 font-medium text-xs sm:text-sm mt-2">
          {format(new Date(blog.publishedAt), "MMM dd, yyyy")}
        </span>
      </div>
    </div>
  );
};

export default BlogLayoutTwo;
