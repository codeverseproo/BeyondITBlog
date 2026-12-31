/**
 * THE author source for BeyondIT — the one place author information lives.
 * Previously every component hard-coded the author (or, worse, read the
 * per-article frontmatter `author`, where 110 posts carry the domain
 * string "beyondit.blog"). AuthorBox, BlogDetails, ArticleSchema/JSON-LD
 * and the About page all read from here via getAuthor(). Nothing here is
 * invented: name/role/bio/links come from the site's own JSON-LD and
 * siteMetaData, the avatar is /profile-img.png.
 */
import siteMetadata from '@/src/utils/siteMetaData';

export const author = {
  name: 'HiteshSingh Solanki',
  role: 'Software Engineer & Content Creator',
  bio: 'Hitesh writes BeyondIT — essays on AI agents, systems architecture, and web performance, for engineers who ship production code.',
  shortBio: 'Essays on AI agents, systems architecture, and web performance.',
  avatar: '/profile-img.png',
  avatarAlt: 'HiteshSingh Solanki, author of BeyondIT',
  url: '/about',
  absoluteUrl: `${siteMetadata.siteUrl}/about`,
  email: siteMetadata.email,
  jobTitle: 'Software Engineer & Content Creator',
  knowsAbout: siteMetadata.knowsAbout || [],
  sameAs: siteMetadata.sameAs || [],
  socials: {
    linkedin: siteMetadata.linkedin,
    github: siteMetadata.github,
    twitter: siteMetadata.twitter,
    medium: siteMetadata.Medium,
  },
};

/** The single author of BeyondIT. Returns the object above (a copy). */
export function getAuthor() {
  return { ...author, socials: { ...author.socials } };
}

export default author;
