import { cx } from "@/src/utils";
import Link from "next/link";
import React from "react";

const Tag = ({ link = "#", name, ...props }) => {
  return (
    <Link
      href={link}
      prefetch={false}
      className={cx(
        // Plain text link with a accent dot — no chip/badge background.
        "inline-flex items-center gap-2 text-dark/80 dark:text-light/80 font-medium hover:text-accent transition-colors duration-150 text-xs sm:text-sm",
        props.className
      )}
    >
      <span className="inline-block w-1.5 h-1.5 bg-accent" aria-hidden="true" />
      {name}
    </Link>
  );
};

export default Tag;
