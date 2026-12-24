import React from 'react'
import MDXContent from './MdxContent'
import ChapterNavigation from '../ChapterNavigation/ChapterNavigation'

const mdxComponents = {
  ChapterNavigation,
}

const RenderMdx = ({ blog }) => {
  return (
    <div
      className="font-in prose prose-lg md:prose-xl max-w-[700px] w-full mx-auto leading-relaxed text-dark/85 dark:text-light/85
      prose-blockquote:bg-transparent
      prose-blockquote:p-0
      prose-blockquote:pl-6
      prose-blockquote:border-l-4
      prose-blockquote:border-dark
      prose-blockquote:font-serif
      prose-blockquote:italic
      prose-blockquote:text-dark/75
      prose-figure:relative
      prose-figcaption:mt-2
      prose-figcaption:mb-4
      prose-figcaption:text-center
      prose-figcaption:text-sm
      prose-li:marker:text-dark/60
      dark:prose-invert
      dark:prose-blockquote:border-light
      dark:prose-blockquote:text-light/75
      dark:prose-li:marker:text-light/60"
    >
      <MDXContent code={blog.body} components={mdxComponents} />
    </div>
  )
}

export default RenderMdx
