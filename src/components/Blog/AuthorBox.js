import Image from "next/image";
import Link from "next/link";
import React from "react";
import siteMetadata from "@/src/utils/siteMetaData";

// Author box — the one source of truth for the byline. Facts come only
// from the repo: name + role from the site JSON-LD (layout.js), bio
// from the site description, photo /profile-img.png, links from
// siteMetaData. Nothing invented. Compact under the byline, full at
// the end of the article.
const AuthorBox = ({ variant = "full" }) => {
  const compact = variant === "compact";
  return (
    <aside
      aria-label="About the author"
      className={`w-full ${compact ? "mt-2" : "mt-12"} rounded-lg border border-border bg-card ${compact ? "p-4" : "p-6 md:p-8"}`}
    >
      <div className="flex items-start gap-4 md:gap-5">
        <Link href="/about" className="shrink-0" aria-label="About HiteshSingh Solanki">
          <Image
            src="/profile-img.png"
            alt="HiteshSingh Solanki, author of BeyondIT"
            width={compact ? 56 : 80}
            height={compact ? 56 : 80}
            sizes="80px"
            className={`${compact ? "w-14 h-14" : "w-20 h-20"} rounded-lg object-cover border border-border`}
          />
        </Link>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Written by</p>
          <Link href="/about" className="inline-block">
            <p className="title-sweep font-mr font-semibold text-xl md:text-2xl leading-tight text-dark dark:text-light">
              HiteshSingh Solanki
            </p>
          </Link>
          <p className="mt-1 text-sm font-medium text-dark/70 dark:text-light/70">
            Software Engineer &amp; Content Creator
          </p>
          {!compact && (
            <p className="mt-3 text-base leading-relaxed text-dark/70 dark:text-light/70 max-w-2xl">
              Hitesh writes BeyondIT — essays on AI agents, systems architecture, and web
              performance, for engineers who ship production code.
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={siteMetadata.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="link-sweep text-sm font-medium text-cobalt-text"
            >
              LinkedIn
            </a>
            <a
              href={siteMetadata.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-sweep text-sm font-medium text-cobalt-text"
            >
              GitHub
            </a>
            <Link href="/about" className="link-sweep text-sm font-medium text-cobalt-text">
              More about BeyondIT
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AuthorBox;
