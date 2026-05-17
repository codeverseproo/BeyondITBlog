import { sortBlogs } from '@/src/utils';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import Tag from '../Elements/Tag';
import { slug } from '@/src/utils/slug';

const HomeCoverSection = ({ blogs }) => {
  const sortedBlogs = sortBlogs(blogs);
  const blog = sortedBlogs[0];

  return (
    <div className="w-full max-w-[1200px] mx-auto flex flex-col items-center justify-center mt-12 px-4 sm:px-6 lg:px-8">
      <article className="group flex flex-col lg:flex-row items-center justify-between w-full rounded-3xl overflow-hidden gap-10 lg:gap-16">

        {/* Text Section (Left half on desktop) */}
        <div className="w-full lg:w-1/2 flex flex-col items-center text-center justify-center z-20 text-dark dark:text-light py-4">
          <Tag link={`/categories/${slug(blog.tags[0])}`} name={blog.tags[0]} />

          <Link href={blog.url} prefetch={false} className="mt-6 mb-4">
            <h1 className="font-bold capitalize text-3xl sm:text-4xl md:text-5xl lg:text-[54px] leading-[1.15] tracking-tight">
              <span className="hover:underline underline-offset-4 decoration-2 decoration-dark/50 dark:decoration-light/50 transition-all duration-300">
                {blog.title}
              </span>
            </h1>
          </Link>

          <p className="inline-block md:text-lg lg:text-xl font-in text-dark/70 dark:text-light/70 max-w-lg leading-relaxed">
            {blog.description}
          </p>
        </div>

        {/* Image Section (Right half on desktop) */}
        <Link
          href={blog.url}
          prefetch={false}
          className="w-full lg:w-1/2 relative rounded-3xl overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300 flex-shrink-0 flex items-center justify-center bg-dark/5 dark:bg-light/5"
        >
          <Image
            src={blog.image.src}
            placeholder="blur"
            blurDataURL={blog.image.blurDataURL}
            alt={blog.title}
            width={blog.image.width || 800}
            height={blog.image.height || 600}
            className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-500 ease-in-out"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
            fetchPriority="high"
          />
        </Link>
      </article>
    </div>
  );
};

export default HomeCoverSection;

