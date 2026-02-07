import { sortBlogs } from '@/src/utils';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import Tag from '../Elements/Tag';
import { slug } from 'github-slugger';

const HomeCoverSection = ({ blogs }) => {
  const sortedBlogs = sortBlogs(blogs);
  const blog = sortedBlogs[0];

  return (
    <div className="w-full inline-block">
      <article className="group flex flex-col items-start justify-end mx-5 sm:mx-10 relative h-[60vh] sm:h-[85vh] rounded-3xl overflow-hidden">

        {/* Stronger dark gradient overlay */}
        <div
          className="absolute top-0 left-0 right-0 bottom-0 h-full 
          bg-gradient-to-b from-transparent via-black/60 to-black/80 
          z-10 pointer-events-none transition-opacity duration-300"
        />

        {/* Background image with optional brightness control */}
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt={blog.title}
          fill
          className="w-full h-full object-cover object-center -z-10 brightness-90"
          sizes="100vw"
          priority
          fetchPriority="high"
        />

        {/* Text Section */}
        <div className="w-full lg:w-3/4 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col items-start justify-center z-20 text-light">

          <Tag link={`/categories/${slug(blog.tags[0])}`} name={blog.tags[0]} />

          <Link href={blog.url} className="mt-6">
            <h1
              className="font-bold capitalize text-lg sm:text-xl md:text-3xl lg:text-4xl drop-shadow-lg relative"
              style={{
                background: "rgba(0, 0, 0, 0.5)",
                padding: "0.3rem 0.9rem",
                borderRadius: "0.5rem",
                boxShadow:
                  "0 8px 24px rgba(0, 0, 0, 0.6), 0 0 10px rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                border: "1.5px solid rgba(255, 255, 255, 0.15)",
                lineHeight: 1.1,
                letterSpacing: "0.1em",
                textShadow: "0 3px 6px rgba(0, 0, 0, 0.7)",
                transition: "opacity 1s ease",
                opacity: 1,
                display: "inline-block",
                backgroundClip: "padding-box",
              }}
            >
              {blog.title}
            </h1>
          </Link>

          <p className="hidden sm:inline-block mt-4 md:text-lg lg:text-xl font-in drop-shadow-md">
            {blog.description}
          </p>
        </div>
      </article>
    </div>
  );
};

export default HomeCoverSection;

