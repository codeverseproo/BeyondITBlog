import { cx } from "@/src/utils";
import Link from "next/link";
import React from "react";

// One hairline tab (Phase 12 spec §5.1): plain text, active state is
// accent text + a 2px accent underline. No pill, no chip, no "#"
// prefix, no background fill.
const Category = ({ link = "#", name, active, ...props }) => {
  return (
    <Link
      href={link}
      prefetch={false}
      aria-current={active ? "page" : undefined}
      className={cx(
        "inline-block py-2.5 px-3 md:px-4 -mb-px border-b-2 whitespace-nowrap text-sm md:text-base font-medium min-h-11 transition-colors duration-150",
        props.className,
        active
          ? "border-accent text-accent"
          : "border-transparent text-muted-foreground hover:text-dark dark:hover:text-light"
      )}
    >
      {name}
    </Link>
  );
};

export default Category;
