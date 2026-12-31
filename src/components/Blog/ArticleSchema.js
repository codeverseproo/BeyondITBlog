import React from 'react';
import siteMetadata from '@/src/utils/siteMetaData';
import { getAuthor } from '@/src/lib/author';

// Single source of article structured data for every article page.
// This is the ONLY article-type JSON-LD emitted per page: the inline
// <JsonLd> TechArticle / BreadcrumbList / BlogPosting blocks that used to
// live in content/blogs MDX were removed in Phase 2 (FAQPage and
// SoftwareApplication blocks are the only inline ones left, and they are
// not article-type blocks).
const ArticleSchema = ({ blog, imageList }) => {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": `${siteMetadata.siteUrl}${blog.url}#article`,
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `${siteMetadata.siteUrl}${blog.url}`,
        },
        headline: blog.title,
        description: blog.description,
        image: imageList,
        datePublished: new Date(blog.publishedAt).toISOString(),
        // Honest dateModified: only a real, different updatedAt counts;
        // otherwise dateModified == publishedAt (never fabricated).
        dateModified: new Date(
          blog.updatedAt && blog.updatedAt !== blog.publishedAt
            ? blog.updatedAt
            : blog.publishedAt
        ).toISOString(),
        inLanguage: "en-US",
        // Velite readingTime.words is the word count of the MDX source.
        ...(blog.readingTime?.words ? { wordCount: blog.readingTime.words } : {}),
        ...(blog.tags?.[0] ? { articleSection: blog.tags[0] } : {}),
        speakable: {
            "@type": "SpeakableSpecification",
            "xpath": [
                "//h1",
                "//*[@id='ai-summary']"
            ]
        },
        about: blog.tags?.map(tag => ({
            "@type": "Thing",
            name: tag
        })) || [],
        author: {
            "@type": "Person",
            "@id": `${siteMetadata.siteUrl}/#person`,
            // One author identity, site-wide, from the central author
            // source (src/lib/author.js). Frontmatter `author` values
            // are never used here: 110 posts carry the domain string
            // "beyondit.blog" as author.
            name: getAuthor().name,
            url: getAuthor().absoluteUrl,
            sameAs: getAuthor().sameAs,
            jobTitle: getAuthor().jobTitle,
            knowsAbout: getAuthor().knowsAbout
        },
        publisher: {
            "@type": "Organization",
            "@id": `${siteMetadata.siteUrl}/#organization`,
            name: "BeyondIT",
            url: siteMetadata.siteUrl,
            logo: {
                "@type": "ImageObject",
                url: siteMetadata.siteUrl + siteMetadata.siteLogo
            },
        },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
};

export default ArticleSchema;
