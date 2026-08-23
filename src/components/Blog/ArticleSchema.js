
import React from 'react';
import siteMetadata from '@/src/utils/siteMetaData';

const ArticleSchema = ({ blog, imageList }) => {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `${siteMetadata.siteUrl}${blog.url}`,
        },
        headline: blog.title,
        description: blog.description,
        image: imageList,
        datePublished: new Date(blog.publishedAt).toISOString(),
        dateModified: new Date(blog.updatedAt || blog.publishedAt).toISOString(),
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
            name: blog?.author || siteMetadata.author,
            url: siteMetadata.authorUrl,
            sameAs: siteMetadata.sameAs,
            jobTitle: "Software Engineer & Content Creator",
            knowsAbout: siteMetadata.knowsAbout || []
        },
        publisher: {
            "@type": "Organization",
            name: siteMetadata.title,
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
