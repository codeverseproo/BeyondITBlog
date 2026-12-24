import { compareDesc, parseISO } from "date-fns";

export const cx = (...classNames) => classNames.filter(Boolean).join(" ");

export const getPublishedBlogs = (blogs = []) => {
  return blogs.filter((blog) => blog && blog.isPublished !== false);
};

export const sortBlogs = (blogs = []) => {
  return getPublishedBlogs(blogs)
    .slice()
    .sort((a, b) =>
      compareDesc(parseISO(a.publishedAt), parseISO(b.publishedAt))
    );
};
