import BlogDetails from "@/src/components/Blog/BlogDetails";
import RenderMdx from "@/src/components/Blog/RenderMdx";
import Tag from "@/src/components/Elements/Tag";
import siteMetadata from "@/src/utils/siteMetaData";
import { blogs } from '@/.velite/generated';
import { slug as slugify } from "github-slugger";
import Image from "next/image";
import { notFound } from "next/navigation";
import DisplayAd from "@/src/components/ads/DisplayAd";


export async function generateStaticParams() {
  return blogs.map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = blogs.find((blog) => blog.slug === slug);
  if (!blog) return;

  const publishedAt = new Date(blog.publishedAt).toISOString();
  const modifiedAt = new Date(blog.updatedAt || blog.publishedAt).toISOString();

  let imageList = [siteMetadata.socialBanner];
  if (blog.image) {
    imageList = typeof blog.image.src === "string"
      ? [siteMetadata.siteUrl + blog.image.src]
      : blog.image;
  }

  const ogImages = imageList.map((img) => ({
    url: img.includes("http") ? img : siteMetadata.siteUrl + img,
  }));

  const authors = blog?.author ? [blog.author] : siteMetadata.author;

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




export default async function BlogPage({ params }) {
  const { slug } = await params;
  const blog = blogs.find((blog) => blog.slug === slug);

  if (!blog) notFound();

  let imageList = [siteMetadata.socialBanner];
  if (blog.image) {
    imageList = typeof blog.image.src === "string"
      ? [siteMetadata.siteUrl + blog.image.src]
      : blog.image;
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${siteMetadata.siteUrl}${blog.url}`,
    },
    headline: blog.title,
    description: blog.description,
    image: imageList,
    datePublished: new Date(blog.publishedAt).toISOString(),
    dateModified: new Date(blog.updatedAt || blog.publishedAt).toISOString(),
    author: {
      "@type": "Person",
      name: blog?.author || siteMetadata.author,
      url: siteMetadata.authorWebsite || siteMetadata.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: siteMetadata.title,
      logo: {
        "@type": "ImageObject",
        url: siteMetadata.siteUrl + "/images/logo.png", // Ensure this logo exists
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>


        <div className="mb-8 text-center relative w-full h-[70vh] bg-dark">
          <div className="absolute top-0 left-0 right-0 bottom-0 h-full bg-dark/70 dark:bg-dark/50 z-10" />
          <Image
            src={blog.image.src}
            placeholder="blur"
            blurDataURL={blog.image.blurDataURL}
            alt={blog.title}
            width={blog.image.width}
            height={blog.image.height}
            className="aspect-square w-full h-full object-cover object-center brightness-75"
            priority
            fetchPriority="high"
            sizes="100vw"
          />
          {/* Banner Ad Above Featured Image - Responsive */}


          <div className="w-full z-20 flex flex-col items-center justify-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4">
            <Tag
              name={blog.tags[0]}
              link={`/categories/${slugify(blog.tags[0])}`}
              className="px-6 text-sm py-2 mb-4"
            />
            <h1 className="text-white text-3xl sm:text-4xl md:text-4xl lg:text-4xl font-extrabold tracking-widest uppercase max-w-[90vw] relative" style={{
              background: "rgba(0, 0, 0, 0.5)",
              padding: "0.4rem 1.1rem",
              borderRadius: "0.5rem",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.6), 0 0 10px rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              border: "1.5px solid rgba(255, 255, 255, 0.15)",
              lineHeight: 1.1,
              letterSpacing: "0.18em",
              textShadow: "0 3px 6px rgba(0, 0, 0, 0.8)",
              transition: "opacity 1s ease",
              opacity: 1,
            }}>{blog.title}</h1>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 my-8 relative z-10">
          {/* Desktop: 970x250, Tablet: 728x90, Mobile: 320x100 */}
          <div className="hidden lg:block">
            <DisplayAd size="970x250" index={1} />
          </div>
          <div className="hidden md:block lg:hidden">
            <DisplayAd size="728x90" index={1} />
          </div>
          <div className="block md:hidden">
            <DisplayAd size="320x100" index={1} />
          </div>
        </div>

        <BlogDetails blog={blog} slug={slug} />

        <div className="grid grid-cols-12 gap-y-8 lg:gap-8 sxl:gap-16 mt-8 px-5 md:px-10">
          <div className="col-span-12 lg:col-span-4">
            <div className="sticky top-6">
              <details className="border-[1px] border-solid border-dark dark:border-light text-dark dark:text-light rounded-lg p-4 max-h-[60vh] overflow-hidden overflow-y-auto" open>
                <summary className="text-lg font-semibold capitalize cursor-pointer">Table Of Content</summary>
                <ul className="mt-4 font-in text-base">
                  {blog.toc.map((item) => (
                    <TableOfContentsItem key={item.url} item={item} />
                  ))}
                </ul>
              </details>
              {/* Premium Sticky Sidebar Ad - High Viewability */}
              <div className="mt-8">
                <DisplayAd size="300x250" index={3} enableRefresh={true} />
              </div>
            </div>
          </div>
          <RenderMdx blog={blog} />
        </div>
      </article>

    </>
  );
}

