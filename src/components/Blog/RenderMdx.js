"use client"
import React from 'react'
import MDXContent from './MdxContent'

import ChapterNavigation from '../ChapterNavigation/ChapterNavigation';
import AdPlusInArticle from '../ads/AdPlusInArticle';
import NewsletterInjector from './NewsletterInjector';


const mdxComponents = {
  // Add any custom components here

  ChapterNavigation: ChapterNavigation
}

const RenderMdx = ({ blog }) => {
  return (
    <div className='col-span-1 lg:col-span-8 font-in prose prose-lg md:prose-xl max-w-[700px] w-full mx-auto leading-relaxed text-dark/80 dark:text-light/80
    
    prose-blockquote:bg-transparent
    prose-blockquote:p-0
    prose-blockquote:pl-6
    prose-blockquote:border-l-4
    prose-blockquote:border-dark
    prose-blockquote:font-serif
    prose-blockquote:italic
    prose-blockquote:text-dark/70

    prose-figure:relative
    prose-figcaption:mt-2
    prose-figcaption:mb-4
    prose-figcaption:text-center
    prose-figcaption:text-sm

    prose-li:marker:text-dark/50

    dark:prose-invert
    dark:prose-blockquote:border-light
    dark:prose-blockquote:text-light/70
    dark:prose-li:marker:text-light/50

    first-letter:text-5xl
    sm:first-letter:text-6xl
    first-letter:font-bold
    first-letter:mr-2
    first-letter:float-left'>

      <NewsletterInjector>
        <AdPlusInArticle>
          <MDXContent code={blog.body} components={mdxComponents} />
        </AdPlusInArticle>
      </NewsletterInjector>

    </div>
  )
}

export default RenderMdx
