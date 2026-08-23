import { cx } from "@/src/utils";
import Link from "next/link";
import React from "react";

const Tag = ({ link = "#", name, ...props }) => {
  return (
    <Link
      href={link}
      prefetch={false}
      className={cx(
        "inline-block py-1 px-3 bg-dark/5 dark:bg-light/10 text-dark/80 dark:text-light/80 rounded capitalize font-medium hover:text-dark dark:hover:text-light hover:bg-dark/10 dark:hover:bg-light/20 transition-all ease duration-200 text-xs sm:text-sm",
        props.className
      )}
    >
      {name}
    </Link>
  );
};

export default Tag;
