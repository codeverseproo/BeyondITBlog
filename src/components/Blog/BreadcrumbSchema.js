
import React from 'react';
import siteMetadata from '@/src/utils/siteMetaData';
import { slug } from '@/src/utils/slug';

const BreadcrumbSchema = ({ blog }) => {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": siteMetadata.siteUrl
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": "Blogs",
                "item": `${siteMetadata.siteUrl}/categories/all`
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": blog.tags[0],
                "item": `${siteMetadata.siteUrl}/categories/${slug(blog.tags[0])}`
            },
            {
                "@type": "ListItem",
                "position": 4,
                "name": blog.title,
                "item": `${siteMetadata.siteUrl}${blog.url}`
            }
        ]
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
};

export default BreadcrumbSchema;
