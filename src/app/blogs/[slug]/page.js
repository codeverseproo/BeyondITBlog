import BlogDetails from "@/src/components/Blog/BlogDetails";
import RenderMdx from "@/src/components/Blog/RenderMdx";
import Tag from "@/src/components/Elements/Tag";
import siteMetadata from "@/src/utils/siteMetaData";
import { blogs } from '@/.velite/generated';
import { getPublishedBlogs } from "@/src/utils";
import { slug as slugify } from "@/src/utils/slug";
import Image from "next/image";
import { notFound } from "next/navigation";
import HeaderAd from "@/src/components/ads/HeaderAd";
import InArticleAd from "@/src/components/ads/InArticleAd";
import SidebarAd from "@/src/components/ads/SidebarAd";
import ArticleSchema from "@/src/components/Blog/ArticleSchema";
import BreadcrumbSchema from "@/src/components/Blog/BreadcrumbSchema";
import FAQ from "@/src/components/Blog/FAQ";
import RelatedPosts from "@/src/components/Blog/RelatedPosts";
import AuthorBox from "@/src/components/Blog/AuthorBox";
import ShareButtons from "@/src/components/Blog/ShareButtons";
import PrevNextNav from "@/src/components/Blog/PrevNextNav";
import ScrollToTop from "@/src/components/Blog/ScrollToTop";
import ReadingProgressBar from "@/src/components/Blog/ReadingProgressBar";
import TableOfContents from "@/src/components/Blog/TableOfContents";
import { BookmarkButton } from "@/src/components/Blog/Bookmarks";
import Breadcrumbs from "@/src/components/Blog/Breadcrumbs";
import TrackReadsWrapper from "@/src/components/Blog/TrackReadsWrapper";
import FirstPartyData from "@/src/components/ads/FirstPartyData";

const IAB_TAXONOMY = {
  ai: "684",
  agents: "684",
  "machine learning": "684",
  llm: "684",
  frontend: "484",
  react: "484",
  nextjs: "484",
  vite: "484",
  css: "484",
  systems: "678",
  architecture: "678",
  backend: "678",
  devops: "678",
  cloud: "678",
  engineering: "685",
  "software engineering": "685",
  performance: "685",
  testing: "685",
};

function getIABCategory(tags) {
  if (!tags || tags.length === 0) return "599";
  const first = tags[0].toLowerCase();
  return IAB_TAXONOMY[first] || "599";
}

export async function generateStaticParams() {
  return getPublishedBlogs(blogs).map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = getPublishedBlogs(blogs).find((blog) => blog.slug === slug);
  if (!blog) return;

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
    4: "text-sm font-normal text-muted-foreground/80 dark:text-gray-400",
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
        className={`flex items-start group transition-all hover:text-primary ${containerStyles[level] || ""}`}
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
    <details className="w-full max-w-2xl mx-auto border border-border text-dark dark:text-light rounded-lg bg-card p-4 mb-8 overflow-hidden">
      <summary className="text-base sm:text-lg font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary rounded-sm">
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




const calcReadTime = (text) => {
  const words = text ? text.trim().split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
};

export default async function BlogPage({ params }) {
  const { slug } = await params;
  // Drafts are not public: a direct URL to an unpublished slug is a 404.
  const blog = getPublishedBlogs(blogs).find((blog) => blog.slug === slug);

  if (!blog) notFound();

  const readTime = blog.content ? calcReadTime(blog.content.join ? blog.content.join(' ') : String(blog.content)) : 5;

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
        <article className="col-span-1 lg:col-span-8 flex flex-col items-center lg:items-start text-dark dark:text-light">
          {/* Medium Style Header Flow */}
          <header className="flex flex-col items-start w-full mb-8">
            <Breadcrumbs items={[{ label: 'Essays', href: '/categories/all' }, { label: blog.title }]} />
            <div className="flex items-center justify-between w-full mt-2">
              <Tag
                name={blog.tags[0]}
                link={`/categories/${slugify(blog.tags[0])}`}
                className="text-dark/60 dark:text-light/60 font-medium text-sm hover:text-dark dark:hover:text-light transition-colors"
              />
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground font-in">
                  {readTime} min read
                </span>
                <BookmarkButton slug={slug} title={blog.title} />
              </div>
            </div>
            <h1 className="font-mr font-semibold text-[clamp(36px,4.5vw,54px)] leading-[1.08] tracking-[-0.015em] text-dark dark:text-light mt-5 mb-6">
              {blog.title}
            </h1>
            <div className="w-full border-b border-border py-4 mb-2">
              <BlogDetails blog={blog} slug={slug} />
            </div>
            <AuthorBox variant="compact" />
          </header>

          {/* Visible "In short" answer block (AEO): the frontmatter
              `inShort` field (40-60 words), directly under the title/meta
              and before the body. Falls back to `description` when a post
              has no `inShort` yet. `description` is the meta description
              (140-160 chars, ~25 words) and is deliberately NOT used as
              the answer text — one string cannot be both. Phase 3.
              id="ai-summary" is the speakable target in ArticleSchema. */}
          <section id="ai-summary" aria-label="In short" className="w-full rounded-lg px-5 py-5 mb-8 bg-cobalt-tint border-l-4 border-cobalt">
            <p className="flex items-center gap-2 text-sm font-semibold mb-2 text-cobalt">
              <span className="inline-block w-2 h-2 bg-cobalt" aria-hidden="true" />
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
              image on the article route. */}
          <div className="relative w-full rounded-lg overflow-hidden mb-12 flex items-center justify-center bg-muted border border-border">
            <Image
              src={blog.image.src}
              placeholder="blur"
              blurDataURL={blog.image.blurDataURL}
              alt={blog.title}
              width={blog.image.width || 1200}
              height={blog.image.height || 600}
              className="w-full h-auto object-contain"
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 800px"
            />
          </div>

          {/* Inline TOC for Mobile/Tablet ONLY */}
          <div className="block lg:hidden w-full">
            <InlineTOC toc={blog.toc} />
          </div>

          {/* MDX Content — measure capped at ~65ch, 18px/1.75 body.
              Type scale lives in globals.css (.prose overrides). */}
          <div className="w-full prose max-w-[65ch] leading-relaxed text-dark/80 dark:text-light/80 mt-8">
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

          <PrevNextNav slug={slug} />

          <RelatedPosts currentSlug={slug} currentTags={blog.tags} />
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
