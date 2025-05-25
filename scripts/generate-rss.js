// scripts/generate-rss.js
import fs from "fs";
import blogs from '../.velite/generated/blogs.json' assert { type: 'json' };

import siteMetadata from "../src/utils/siteMetaData.js";
import { Feed } from "feed";

const generateRSS = async () => {
  const feed = new Feed({
    title: siteMetadata.title,
    description: siteMetadata.description,
    id: siteMetadata.siteUrl,
    link: siteMetadata.siteUrl,
    language: "en",
    favicon: `${siteMetadata.siteUrl}/favicon.ico`,
    copyright: `All rights reserved ${new Date().getFullYear()}, ${siteMetadata.author}`,
    updated: new Date(),
    feedLinks: {
      rss2: `${siteMetadata.siteUrl}/rss.xml`,
    },
    author: {
      name: siteMetadata.author,
      link: siteMetadata.siteUrl,
    },
  });

  blogs.forEach((post) => {
    const url = `${siteMetadata.siteUrl}/blog/${post.slug}`;
    feed.addItem({
      title: post.title,
      id: url,
      link: url,
      description: post.description,
      content: post.body.raw, // or you can render to HTML if needed
      date: new Date(post.publishedAt),
      image: post.image?.src ? `${siteMetadata.siteUrl}${post.image.src}` : undefined,
      author: [
        {
          name: post.author || siteMetadata.author,
          link: siteMetadata.twitter,
        },
      ],
    });
  });

  fs.mkdirSync("./public", { recursive: true });
  fs.writeFileSync("./public/rss.xml", feed.rss2());
};

generateRSS();

