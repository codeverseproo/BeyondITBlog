// Server component (deliberately NO "use client"): MDXContent evaluates
// Velite-compiled MDX with new Function() on the server only. AdInjector
// below is a client component that receives this server-rendered content
// as children — that is allowed in App Router.
// Phase 12: the old NewsletterInjector is gone. It injected the
// newsletter card with a MutationObserver + setTimeout + 1500ms fallback
// timer + createPortal into a div inserted after the 5th paragraph —
// late pop-in, layout shift, wrong-place / missing-card failures, and
// orphaned containers on unmount. The card is now a normal
// server-rendered <NewsletterCta /> in the article page (after the
// TL;DR / hero), so it is in the initial HTML at a fixed position.
import React from 'react'
import MDXContent from './MdxContent'

import ChapterNavigation from '../ChapterNavigation/ChapterNavigation';
import AdInjector from './AdInjector';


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

      <AdInjector>
        <MDXContent code={blog.body} components={mdxComponents} />
      </AdInjector>

    </div>
  )
}

export default RenderMdx
