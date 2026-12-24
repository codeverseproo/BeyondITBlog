import BlogDetails from "@/src/components/Blog/BlogDetails";
import RenderMdx from "@/src/components/Blog/RenderMdx";
import Tag from "@/src/components/Elements/Tag";
import siteMetadata from "@/src/utils/siteMetaData";
import { blogs } from "@/.velite/generated";
import { getPublishedBlogs } from "@/src/utils";
import { slug as slugify } from "@/src/utils/slug";
import { getIABCategory } from "@/src/config/ads.config";
import Image from "next/image";
import { notFound } from "next/navigation";
import HeaderAd from "@/src/components/ads/HeaderAd";
import SidebarAd from "@/src/components/ads/SidebarAd";
import ArticleSchema from "@/src/components/Blog/ArticleSchema";
import BreadcrumbSchema from "@/src/components/Blog/BreadcrumbSchema";
import RelatedPosts from "@/src/components/Blog/RelatedPosts";
import ScrollToTop from "@/src/components/Blog/ScrollToTop";
import ReadingProgressBar from "@/src/components/Blog/ReadingProgressBar";
import TableOfContents from "@/src/components/Blog/TableOfContents";
import { BookmarkButton } from "@/src/components/Blog/Bookmarks";
import Breadcrumbs from "@/src/components/Blog/Breadcrumbs";
import TrackReadsWrapper from "@/src/components/Blog/TrackReadsWrapper";
import FirstPartyData from "@/src/components/ads/FirstPartyData";

export async function generateStaticParams() {
  return getPublishedBlogs(blogs).map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = getPublishedBlogs(blogs).find((b) => b.slug === slug);
  if (!blog) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const publishedAt = new Date(blog.publishedAt).toISOString();
  const modifiedAt = new Date(blog.updatedAt || blog.publishedAt).toISOString();

  let imageList = [siteMetadata.socialBanner];
  if (blog.image) {
    imageList =
      typeof blog.image.src === "string"
        ? [siteMetadata.siteUrl + blog.image.src]
        : blog.image;
  }

  const ogImages = imageList.map((img) => ({
    url: img.includes("http") ? img : siteMetadata.siteUrl + img,
  }));

  const authors = blog?.author ? [blog.author] : [siteMetadata.author];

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
      authors,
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
    2: "pl-0 pt-4 border-t border-border",
    3: "pl-4 sm:pl-6 border-l-2 border-border ml-1",
    4: "pl-8 sm:pl-10 ml-1",
  };

  const textStyles = {
    2: "text-base font-semibold text-foreground",
    3: "text-sm font-medium text-muted-foreground",
    4: "text-sm font-normal text-muted-foreground",
  };

  const bulletMap = {
    3: "●",
    4: "○",
  };

  const Bullet =
    level >= 3 ? (
      <span className="mr-2 text-xs leading-5 text-muted-foreground" aria-hidden="true">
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

      {item.items?.length > 0 ? (
        <ul className="mt-1 space-y-1">
          {item.items.map((subItem) => (
            <TableOfContentsItem key={subItem.url} item={subItem} level={level + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function InlineTOC({ toc }) {
  if (!toc || toc.length === 0) return null;

  return (
    <details className="w-full max-w-2xl mx-auto border border-border bg-muted/40 text-foreground rounded-xl p-4 mb-8 overflow-hidden">
      <summary className="text-base sm:text-lg font-semibold capitalize cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary rounded-sm">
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

export default async function BlogPage({ params }) {
  const { slug } = await params;
  const blog = getPublishedBlogs(blogs).find((b) => b.slug === slug);

  if (!blog) notFound();

  const readTimeText = blog.readingTime?.text || "5 min read";

  let imageList = [siteMetadata.socialBanner];
  if (blog.image) {
    imageList =
      typeof blog.image.src === "string"
        ? [siteMetadata.siteUrl + blog.image.src]
        : blog.image;
  }

  const tocHeadings =
    blog.toc?.map((item) => ({
      id: item.url?.replace("#", "") || item.url,
      text: item.title,
      level: 2,
    })) || [];

  const primaryTag = blog.tags?.[0] || "Engineering";

  return (
    <>
      <FirstPartyData tags={blog.tags} slug={slug} iabCategory={getIABCategory(blog.tags)} />
      <ArticleSchema blog={blog} imageList={imageList} />
      <BreadcrumbSchema blog={blog} />
      <ReadingProgressBar />

      <main
        id="main-content"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-20 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-16"
      >
        <div className="col-span-1 lg:col-span-8">
          <TrackReadsWrapper slug={slug}>
            <article className="flex flex-col items-center lg:items-start text-dark dark:text-light">
              <header className="flex flex-col items-start w-full mb-6">
                <Breadcrumbs
                  items={[
                    { label: "Blogs", href: "/categories/all" },
                    { label: primaryTag, href: `/categories/${slugify(primaryTag)}` },
                    { label: blog.title },
                  ]}
                />
                <div className="flex items-center justify-between w-full mt-2">
                  <Tag
                    name={primaryTag}
                    link={`/categories/${slugify(primaryTag)}`}
                    className="uppercase text-dark/70 dark:text-light/70 font-medium text-sm tracking-widest hover:text-dark dark:hover:text-light transition-colors"
                  />
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground font-in">
                      {readTimeText}
                    </span>
                    <BookmarkButton slug={slug} title={blog.title} />
                  </div>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[42px] font-bold tracking-tight text-dark dark:text-light mt-3 mb-5 leading-[1.2] font-mr">
                  {blog.title}
                </h1>
                <div className="w-full border-y border-border py-4">
                  <BlogDetails blog={blog} slug={slug} />
                </div>
              </header>

              {/* Hero Image above top ad for optimal LCP */}
              <div className="relative w-full rounded-2xl overflow-hidden mb-6 flex items-center justify-center bg-muted">
                <Image
                  src={blog.image.src}
                  placeholder="blur"
                  blurDataURL={blog.image.blurDataURL}
                  alt={blog.title}
                  width={blog.image.width || 1200}
                  height={blog.image.height || 630}
                  className="w-full h-auto object-contain"
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 800px"
                />
              </div>

              {/* Visible TL;DR Summary for Readers & Speakable/AEO */}
              {blog.description ? (
                <section
                  id="article-summary"
                  aria-label="Article summary"
                  className="w-full rounded-xl border border-border bg-muted/50 px-5 py-4 mb-6 text-sm sm:text-base text-foreground/90 leading-relaxed"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-accentDark mb-1">
                    TL;DR
                  </p>
                  <p>{blog.description}</p>
                </section>
              ) : null}

              {/* Top Banner Ad placed below Hero Image so LCP is unblocked */}
              <div className="w-full flex justify-center lg:justify-start mb-6">
                <HeaderAd />
              </div>

              <div className="block lg:hidden w-full">
                <InlineTOC toc={blog.toc} />
              </div>

              <div className="w-full mt-4">
                <RenderMdx blog={blog} />
              </div>

              <hr className="my-10 w-full border-border" />

              <RelatedPosts currentSlug={slug} currentTags={blog.tags} />
            </article>
          </TrackReadsWrapper>
        </div>

        <aside className="hidden lg:block lg:col-span-4 relative">
          <div className="sticky top-24 self-start flex flex-col items-start w-full">
            <div className="w-full flex justify-center mb-8 min-h-[250px]">
              <SidebarAd />
            </div>

            <TableOfContents headings={tocHeadings} />
          </div>
        </aside>
      </main>

      <ScrollToTop />
    </>
  );
}
