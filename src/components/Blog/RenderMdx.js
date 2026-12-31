// Server component (deliberately NO "use client"): MDXContent evaluates
// Velite-compiled MDX with new Function() on the server only. AdInjector
// and NewsletterInjector below are client components that receive this
// server-rendered content as children — that is allowed in App Router.
import React from 'react'
import MDXContent from './MdxContent'

import ChapterNavigation from '../ChapterNavigation/ChapterNavigation';
import AdInjector from './AdInjector';
import NewsletterInjector from './NewsletterInjector';


const mdxComponents = {
  // Add any custom components here

  ChapterNavigation: ChapterNavigation
}

const RenderMdx = ({ blog }) => {
  return (
    // Prose scale lives in globals.css (.prose overrides): 18px/1.75
    // body, ~65ch measure (set by the parent), Newsreader headings.
    // The drop cap on the first paragraph is kept — it is the one
    // editorial flourish in the body.
    <div className='col-span-1 lg:col-span-8 font-in prose max-w-none w-full mx-auto leading-relaxed text-dark/80 dark:text-light/80
    dark:prose-invert
    first-letter:text-5xl
    sm:first-letter:text-6xl
    first-letter:font-mr
    first-letter:font-semibold
    first-letter:mr-2
    first-letter:float-left first-letter:leading-[0.85] first-letter:text-cobalt-text'>

      <NewsletterInjector>
        <AdInjector>
          <MDXContent code={blog.body} components={mdxComponents} />
        </AdInjector>
      </NewsletterInjector>

    </div>
  )
}

export default RenderMdx
