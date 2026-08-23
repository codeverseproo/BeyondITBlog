import React from "react";
import Tag from "../Elements/Tag";
import Link from "next/link";
import Image from "next/image";
import { slug } from "@/src/utils/slug";

const BlogLayoutOne = ({ blog }) => {
  return (
    <div className="group flex flex-col w-full h-full text-dark dark:text-light">
      <Link href={blog.url} className="w-full relative aspect-[2/1] overflow-hidden rounded-xl mb-4">
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt={blog.title}
          width={blog.image.width}
          height={blog.image.height}
          className="w-full h-full object-center object-cover group-hover:scale-[1.02] transition-transform ease duration-500"
          sizes="(max-width: 1180px) 100vw, 50vw"
        />
      </Link>

      <div className="w-full flex flex-col items-start px-2">
        <Link href={`/categories/${slug(blog.tags[0])}`} className="uppercase text-accent dark:text-accentDark font-semibold text-xs sm:text-sm tracking-wider mb-2 hover:underline">
          {blog.tags[0]}
        </Link>
        <Link href={blog.url} className="w-full">
          <h2 className="font-bold capitalize text-xl xs:text-2xl sm:text-3xl lg:text-4xl text-dark dark:text-light leading-snug">
            <span className="hover:underline underline-offset-4 decoration-2 decoration-dark/50 dark:decoration-light/50 transition-all duration-300">
              {blog.title}
            </span>
          </h2>
        </Link>
      </div>
    </div>
  );
};

export default BlogLayoutOne;
