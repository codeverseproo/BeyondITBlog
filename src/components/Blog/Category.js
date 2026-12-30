import { cx } from "@/src/utils";
import Link from "next/link";
import React from "react";

const Category = ({ link = "#", name, active, ...props }) => {
  return (
    <Link
      href={link}
      prefetch={false}
      className={cx(
        "inline-block py-2 md:py-2.5 px-4 md:px-5 rounded-lg border border-transparent transition-colors duration-150 m-1 md:m-2 text-sm md:text-base font-medium min-h-11",
        props.className,
        active
          ? "bg-dark/5 dark:bg-light/10 border-border text-dark dark:text-light"
          : "text-dark/60 dark:text-light/60 hover:text-dark dark:hover:text-light hover:border-border"
      )}
    >
      #{name}
    </Link>
  );
};

export default Category;
