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
    // Phase 7: NO drop cap. The first-letter drop cap broke the first
    // paragraph of every article whose body opens with a tagline
    // ("** U nderstand the Paradox..." — a giant "U" and literal
    // asterisks, because the cap applied to the `**` markdown). The
    // body opens with a clean paragraph now.
    <div className='col-span-1 lg:col-span-8 font-in prose max-w-none w-full mx-auto leading-relaxed text-foreground
    dark:prose-invert'>

      <NewsletterInjector>
        <AdInjector>
          <MDXContent code={blog.body} components={mdxComponents} />
        </AdInjector>
      </NewsletterInjector>

    </div>
  )
}

export default RenderMdx
