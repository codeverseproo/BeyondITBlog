import { blogs } from "@/.velite/generated";
import { getPublishedBlogs } from "@/src/utils";
import { slug } from "@/src/utils/slug";
import siteMetadata from "@/src/utils/siteMetaData";

export default function sitemap() {
  const baseUrl = siteMetadata.siteUrl;
  const published = getPublishedBlogs(blogs);

  const staticRoutes = [
    { path: "/", changeFrequency: "daily", priority: 1.0 },
    { path: "/categories/all", changeFrequency: "daily", priority: 0.9 },
    { path: "/newsletter", changeFrequency: "weekly", priority: 0.8 },
    { path: "/archive", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools", changeFrequency: "monthly", priority: 0.7 },
    { path: "/uses", changeFrequency: "monthly", priority: 0.6 },
    { path: "/pricing", changeFrequency: "monthly", priority: 0.7 },
    { path: "/sponsor", changeFrequency: "monthly", priority: 0.7 },
    { path: "/about", changeFrequency: "monthly", priority: 0.6 },
    { path: "/contactus", changeFrequency: "monthly", priority: 0.6 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
    { path: "/disclaimer", changeFrequency: "yearly", priority: 0.4 },
  ].map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categorySlugs = new Set();
  published.forEach((post) => {
    post.tags?.forEach((t) => categorySlugs.add(slug(t)));
  });

  const categoryRoutes = [...categorySlugs].map((cat) => ({
    url: `${baseUrl}/categories/${cat}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const blogRoutes = published.map((post) => ({
    url: `${baseUrl}${post.url}`,
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...blogRoutes];
}
