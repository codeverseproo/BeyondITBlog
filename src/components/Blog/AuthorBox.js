import Image from "next/image";
import Link from "next/link";
import React from "react";
import { getAuthor } from "@/src/lib/author";

// Author box — reads ONLY from the central author source (src/lib/author.js
// / GET /api/author), never from per-article frontmatter `author` (110
// posts carry the domain string "beyondit.blog" there).
//
// Two variants, 2026 style:
// - "row" (article header): a slim one-line row — 40px round avatar,
//   name + role, social links, Follow. No box, no empty space.
// - "full" (article footer): a compact card with avatar, bio, socials
//   and a Subscribe action.
const AuthorBox = ({ variant = "full" }) => {
  const author = getAuthor();

  if (variant === "compact" || variant === "row") {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 border-y border-border">
        <Link href={author.url} className="flex items-center gap-3 min-w-0" aria-label={`About ${author.name}`}>
          <Image
            src={author.avatar}
            alt={author.avatarAlt}
            width={40}
            height={40}
            sizes="40px"
            className="w-10 h-10 rounded-full object-cover border border-border"
          />
          <span className="min-w-0">
            <span className="block font-semibold text-base leading-tight text-foreground truncate">
              {author.name}
            </span>
            <span className="block text-sm text-muted-foreground leading-tight">
              {author.role}
            </span>
          </span>
        </Link>
        <span className="ml-auto flex items-center gap-4">
          <a href={author.socials.linkedin} target="_blank" rel="noopener noreferrer" className="link-sweep text-sm font-medium text-accent">
            LinkedIn
          </a>
          <a href={author.socials.github} target="_blank" rel="noopener noreferrer" className="link-sweep text-sm font-medium text-accent">
            GitHub
          </a>
          <Link href="/newsletter" aria-label="Follow BeyondIT — subscribe to the newsletter" className="inline-flex items-center justify-center min-h-9 px-4 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors">
            Follow
          </Link>
        </span>
      </div>
    );
  }

  return (
    <aside
      aria-label="About the author"
      className="w-full rounded-md border border-border bg-card p-6 md:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-5">
        <Link href={author.url} className="shrink-0" aria-label={`About ${author.name}`}>
          <Image
            src={author.avatar}
            alt={author.avatarAlt}
            width={72}
            height={72}
            sizes="72px"
            className="w-[72px] h-[72px] rounded-full object-cover border border-border"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">Written by</p>
          <Link href={author.url} className="inline-block">
            <p className="title-sweep font-mr font-semibold text-xl md:text-2xl leading-tight text-foreground">
              {author.name}
            </p>
          </Link>
          <p className="mt-0.5 text-sm font-medium text-muted-foreground">{author.role}</p>
          <p className="mt-3 text-base leading-relaxed text-ink-soft max-w-2xl">
            {author.bio}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={author.socials.linkedin} target="_blank" rel="noopener noreferrer" className="link-sweep text-sm font-medium text-accent">
              LinkedIn
            </a>
            <a href={author.socials.github} target="_blank" rel="noopener noreferrer" className="link-sweep text-sm font-medium text-accent">
              GitHub
            </a>
            <a href={author.socials.twitter} target="_blank" rel="noopener noreferrer" className="link-sweep text-sm font-medium text-accent">
              X
            </a>
            <Link href={author.url} className="link-sweep text-sm font-medium text-accent">
              More about BeyondIT
            </Link>
            <Link href="/newsletter" aria-label="Subscribe to the BeyondIT newsletter from the author card" className="ml-auto inline-flex items-center justify-center min-h-10 px-5 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors">
              Subscribe
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AuthorBox;
