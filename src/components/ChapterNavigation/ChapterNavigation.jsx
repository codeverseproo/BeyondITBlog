"use client";
import Link from "next/link";

const ChapterNavigation = ({ prev, next }) => {
  if (!prev && !next) return null;

  return (
    <div className="mt-16 mb-8 flex flex-col md:flex-row justify-between items-stretch gap-4 px-4 sm:px-6 lg:px-8">
      {prev && (
        <Link
          href={prev.href}
          className="group flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl p-5 transition-all shadow-md"
        >
          <div className="text-sm text-gray-500 dark:text-gray-400">Previous Chapter</div>
          <div className="mt-1 text-lg font-semibold text-gray-900 dark:text-white group-hover:underline">
            ← {prev.title}
          </div>
        </Link>
      )}

      {next && (
        <Link
          href={next.href}
          className="group flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl p-5 transition-all shadow-md text-right"
        >
          <div className="text-sm text-gray-500 dark:text-gray-400">Next Chapter</div>
          <div className="mt-1 text-lg font-semibold text-gray-900 dark:text-white group-hover:underline">
            {next.title} →
          </div>
        </Link>
      )}
    </div>
  );
};

export default ChapterNavigation;

