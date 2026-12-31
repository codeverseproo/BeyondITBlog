import BlogDetails from "@/src/components/Blog/BlogDetails";
import RenderMdx from "@/src/components/Blog/RenderMdx";
import Tag from "@/src/components/Elements/Tag";
import siteMetadata from "@/src/utils/siteMetaData";
import { blogs } from '@/.velite/generated';
import { getPublishedBlogs } from "@/src/utils";
import { slug as slugify } from "@/src/utils/slug";
import { getIABCategory } from "@/src/config/ads.config";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeaderAd from "@/src/components/ads/HeaderAd";
import SidebarAd from "@/src/components/ads/SidebarAd";
import ArticleSchema from "@/src/components/Blog/ArticleSchema";
import BreadcrumbSchema from "@/src/components/Blog/BreadcrumbSchema";
import FAQ from "@/src/components/Blog/FAQ";
import RelatedPosts from "@/src/components/Blog/RelatedPosts";
import AuthorBox from "@/src/components/Blog/AuthorBox";
import ShareButtons from "@/src/components/Blog/ShareButtons";
import PrevNextNav from "@/src/components/Blog/PrevNextNav";
import SubscribeBand from "@/src/components/Home/SubscribeBand";
import { getIssueForBlog, getIssueNeighbours, formatIssueDate } from "@/src/lib/issue";
import ScrollToTop from "@/src/components/Blog/ScrollToTop";
import ReadingProgressBar from "@/src/components/Blog/ReadingProgressBar";
import TableOfContents from "@/src/components/Blog/TableOfContents";
import { BookmarkButton } from "@/src/components/Blog/Bookmarks";
import NewsletterCta from "@/src/components/MDX/NewsletterCta";
import TrackReadsWrapper from "@/src/components/Blog/TrackReadsWrapper";
import FirstPartyData from "@/src/components/ads/FirstPartyData";

export async function generateStaticParams() {
  return getPublishedBlogs(blogs).map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = getPublishedBlogs(blogs).find((blog) => blog.slug === slug);
  if (!blog) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const publishedAt = new Date(blog.publishedAt).toISOString();
  // Honest dateModified: only a real, different updatedAt counts as a
  // modification; otherwise dateModified == publishedAt.
  const modifiedAt = new Date(
    blog.updatedAt && blog.updatedAt !== blog.publishedAt
      ? blog.updatedAt
      : blog.publishedAt
  ).toISOString();

  let imageList = [siteMetadata.socialBanner];
  if (blog.image) {
    imageList = typeof blog.image.src === "string"
      ? [siteMetadata.siteUrl + blog.image.src]
      : blog.image;
  }

  const ogImages = imageList.map((img) => ({
    url: img.includes("http") ? img : siteMetadata.siteUrl + img,
  }));

  // OG author is the Person, site-wide. Frontmatter `author` is ignored
  // here: 110 posts carry the domain string "beyondit.blog" as author.
  const authors = [siteMetadata.author];

  return {
    title: blog.title,
    description: blog.description,
    openGraph: {
      title: blog.title,
      description: blog.description,
      url: siteMetadata.siteUrl + blog.url,
      siteName: siteMetadata.title,
      locale: "en_US",
      type: "article",
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      images: ogImages,
      authors: authors.length > 0 ? authors : [siteMetadata.author],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.description,
      images: ogImages,
    },
    alternates: {
      canonical: `/blogs/${blog.slug}`,
    },
  };
}

function TableOfContentsItem({ item, level = 2 }) {
  const containerStyles = {
    2: "pl-0 pt-4 border-t border-muted dark:border-light/20",
    3: "pl-4 sm:pl-6 border-l-2 border-muted dark:border-light/10 ml-1",
    4: "pl-8 sm:pl-10 ml-1",
  };

  const textStyles = {
    2: "text-base font-semibold text-foreground dark:text-light",
    3: "text-sm font-medium text-muted-foreground dark:text-gray-300",
    4: "text-sm font-normal text-muted-foreground dark:text-gray-400",
  };

  const bulletMap = {
    3: "●",
    4: "○",
  };

  const Bullet = level >= 3 ? (
    <span className="mr-2 text-xs leading-5 text-muted-foreground dark:text-gray-400">
      {bulletMap[level]}
    </span>
  ) : null;

  return (
    <li className="py-1">
      <a
        href={item.url}
        className={`flex items-start group transition-all hover:text-accent ${containerStyles[level] || ""}`}
      >
        {Bullet}
        <span className={`group-hover:underline ${textStyles[level] || ""}`}>
          {item.title}
        </span>
      </a>

      {item.items?.length > 0 && (
        <ul className={`mt-${level === 3 ? "2" : "1"} space-y-1`}>
          {item.items.map((subItem) => (
            <TableOfContentsItem key={subItem.url} item={subItem} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function InlineTOC({ toc }) {
  if (!toc || toc.length === 0) return null;

  return (
    <details className="w-full max-w-2xl mx-auto border border-border text-dark dark:text-light rounded-md bg-card p-4 mb-8 overflow-hidden">
      <summary className="text-base sm:text-lg font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent rounded-sm">
        In this article
      </summary>
      <ul className="mt-4 font-in text-sm sm:text-base">
        {toc.map((item) => (
          <TableOfContentsItem key={item.url} item={item} level={2} />
        ))}
      </ul>
    </details>
  );
}




// Read time comes from Velite's readingTime (computed from the compiled
// body text, e.g. "9 min read"). The old code computed it from
// blog.content, which Velite does not generate — so every article showed
// a constant "5 min read" in the byline, contradicting the body tables
// and the related-posts cards. Never hand-write a read time in the body.
const getReadTimeText = (blog) => blog.readingTime?.text || "5 min read";

export default async function BlogPage({ params }) {
  const { slug } = await params;
  // Drafts are not public: a direct URL to an unpublished slug is a 404.
  const blog = getPublishedBlogs(blogs).find((blog) => blog.slug === slug);

  if (!blog) notFound();

  const readTimeText = getReadTimeText(blog);

  // Issue context (Phase 12 spec §4): the issue of this essay's
  // publication week, computed at build time — for the breadcrumb
  // line and the issue-relative prev/next navigation.
  const publishedBlogs = getPublishedBlogs(blogs);
  const issue = getIssueForBlog(publishedBlogs, blog);
  const neighbours = getIssueNeighbours(publishedBlogs, blog);

  let imageList = [siteMetadata.socialBanner];
  if (blog.image) {
    imageList = typeof blog.image.src === "string"
      ? [siteMetadata.siteUrl + blog.image.src]
      : blog.image;
  }

  // Velite toc is nested (items carry their own items); flatten it
  // preserving depth so the sidebar TOC shows real H2/H3/H4 levels
  // instead of flattening everything to level 2.
  const flattenToc = (items, level = 2, out = []) => {
    (items || []).forEach((item) => {
      out.push({
        id: item.url?.replace("#", "") || item.url,
        text: item.title,
        level,
      });
      if (item.items?.length) flattenToc(item.items, Math.min(level + 1, 4), out);
    });
    return out;
  };
  const tocHeadings = flattenToc(blog.toc);

  return (
    <>
      <FirstPartyData tags={blog.tags} slug={slug} iabCategory={getIABCategory(blog.tags)} />
      <ArticleSchema blog={blog} imageList={imageList} />
      <BreadcrumbSchema blog={blog} />
      <ReadingProgressBar />

      {/* 2-Column Desktop Grid */}
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-20 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-16">

        {/* Main Article Content (Left Column on Desktop) */}
        <TrackReadsWrapper slug={slug}>
        <article className="col-span-1 lg:col-span-8 flex flex-col items-center lg:items-start text-foreground">
          {/* Article header, redesigned Phase 7: tag + read time row,
              H1, one compact byline (BlogDetails), then a slim author
              row — NOT the old giant bordered AuthorBox, which left a
              big empty box at the top of every article. The full author
              card lives at the end of the article. */}
          <header className="flex flex-col items-start w-full mb-8">
            {/* Issue breadcrumb line (Phase 12 spec §4): mono 12px,
                muted, above the tag row. The issue number links to
                the archive issue anchor. */}
            {issue && (
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground mb-3">
                <Link href={`/archive#issue-${issue.number}`} className="hover:text-accent">
                  Issue Nº {issue.number}
                </Link>
                {" — "}
                {formatIssueDate(issue.coverDate)}
                {" · "}
                {(blog.tags?.[0] || "Essays").replace(/-/g, " ").toUpperCase()}
              </p>
            )}
            <div className="flex items-center justify-between w-full mt-4">
              <Tag
                name={blog.tags?.[0] || 'Essays'}
                link={`/categories/${slugify(blog.tags?.[0] || 'essays')}`}
                className="text-muted-foreground font-medium text-sm hover:text-foreground transition-colors"
              />
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground font-in">
                  {readTimeText}
                </span>
                <BookmarkButton slug={slug} title={blog.title} />
              </div>
            </div>
            <h1 className="font-mr font-semibold text-[clamp(36px,4.5vw,54px)] leading-[1.08] tracking-[-0.015em] text-foreground mt-5 mb-4">
              {blog.title}
            </h1>
            <div className="w-full">
              <BlogDetails blog={blog} slug={slug} />
            </div>
            <div className="w-full mt-2">
              <AuthorBox variant="row" />
            </div>
          </header>

          {/* Visible "In short" answer block (AEO): the frontmatter
              `inShort` field (40-60 words), directly under the title/meta
              and before the body. Falls back to `description` when a post
              has no `inShort` yet. `description` is the meta description
              (140-160 chars, ~25 words) and is deliberately NOT used as
              the answer text — one string cannot be both. Phase 3.
              id="ai-summary" is the speakable target in ArticleSchema. */}
          <section id="ai-summary" aria-label="In short" className="w-full rounded-md px-5 py-5 mb-8 bg-accent-tint border-l-4 border-accent">
            <p className="flex items-center gap-2 text-sm font-semibold mb-2 text-accent">
              <span className="inline-block w-2 h-2 bg-accent" aria-hidden="true" />
              In short
            </p>
            <p className="text-[19px] leading-relaxed text-ink">
              {blog.inShort || blog.description}
            </p>
          </section>

          {/* Render Ad slot 1 Below Title but Above Featured Image.
              min-h reserves the slot so a late ad does not shift the
              hero image down (CLS). */}
          <div className="w-full flex justify-center lg:justify-start mb-8 min-h-[100px] lg:min-h-[90px]">
            <HeaderAd />
          </div>

          {/* Standardized Hero Image (Uncropped) — the only priority
              image on the article route. Banner, 16/9, with caption. */}
          {blog.image?.src ? (
          <figure className="w-full mb-12">
            <div className="relative w-full rounded-md overflow-hidden flex items-center justify-center bg-muted border border-border">
              <Image
                src={blog.image.src}
                placeholder="blur"
                blurDataURL={blog.image.blurDataURL}
                alt={blog.imageAlt || blog.title}
                width={blog.image.width || 1200}
                height={blog.image.height || 600}
                className="w-full h-auto object-contain"
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 800px"
              />
            </div>
            {blog.imageAlt && (
              <figcaption className="mt-3 text-sm text-muted-foreground">{blog.imageAlt}</figcaption>
            )}
          </figure>
          ) : null}

          {/* Newsletter card — Phase 12: deterministic server-rendered
              placement at a fixed position (after the TL;DR / hero,
              before the body). Replaces the old NewsletterInjector,
              which portal-injected the card after the 5th paragraph
              with a MutationObserver + timers (late pop-in, layout
              shift, wrong-place / missing-card failures). This card
              carries no logo and no decorative square, per spec.
              The end-of-article panel (SubscribeBand, below) is the
              separate second placement. */}
          <NewsletterCta />

          {/* Inline TOC for Mobile/Tablet ONLY */}
          <div className="block lg:hidden w-full">
            <InlineTOC toc={blog.toc} />
          </div>

          {/* MDX Content — measure capped at 720px, 18px/28px body
              (Phase 10 reading spec). Type scale lives in globals.css
              (.prose overrides). */}
          {/* Prose sets its own body colour (ink, 17.2:1). The old
              text-dark/80 wrapper washed the whole body to 80% ink. */}
          <div className="w-full prose max-w-[720px] leading-relaxed mt-8">
            <RenderMdx blog={blog} />
          </div>

          {/* Template FAQ: renders ONLY when the post carries FAQ data
              (blog.faq). Velite has no `faq` schema field yet, so this
              renders nothing today — no FAQs are invented. Once the parent
              adds `faq: s.array(...)` to velite.config.js, posts with
              frontmatter FAQs will render here with FAQPage schema.
              The 6 posts with inline FAQPage <JsonLd> in their MDX keep
              that schema (and their visible markdown FAQ) unchanged. */}
          {blog.faq && blog.faq.length > 0 && (
            <FAQ questions={blog.faq} />
          )}

          {/* Medium-style Footer Elements */}
          <hr className="my-10 w-full border-border" />

          <AuthorBox variant="full" />

          <div className="mt-10 w-full">
            <ShareButtons title={blog.title} url={`${siteMetadata.siteUrl}/blogs/${blog.slug}`} />
          </div>

          <PrevNextNav prev={neighbours.prev} next={neighbours.next} inIssue={neighbours.inIssue} />

          <RelatedPosts currentSlug={slug} currentTags={blog.tags} />

          {/* End-of-article newsletter: the flat subscribe band
              (Phase 12 spec §3.8), not the old ink panel. */}
          <div className="mt-10 w-full">
            <SubscribeBand />
          </div>
        </article>
      </TrackReadsWrapper>

        {/* Right Sidebar (Desktop ONLY) */}
        <aside className="hidden lg:block lg:col-span-4 relative">
          <div className="sticky top-24 self-start flex flex-col items-start w-full">

            {/* Premium Sidebar Ad (Above TOC) */}
            <div className="w-full flex justify-center mb-8 min-h-[250px]">
              <SidebarAd />
            </div>

            {/* Sticky TOC with Active Heading Tracking */}
            <TableOfContents headings={tocHeadings} />
          </div>
        </aside>

        {/* Mobile/Tablet Ad slot 3 (Fallback) has been removed per request (only show on large display) */}
      </div>

      <ScrollToTop />
    </>
  );
}
