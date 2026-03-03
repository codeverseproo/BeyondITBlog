import { cx } from "@/src/utils";
import Link from "next/link";
import React from "react";

const Category = ({ link = "#", name, active, ...props }) => {
  return (
    <Link
      href={link}
      prefetch={false}
      className={cx(
        "inline-block py-1 md:py-1.5 px-4 md:px-6 rounded-md hover:scale-[1.02] transition-all ease duration-200 m-1 md:m-2 text-sm md:text-base font-medium",
        props.className,
        active
          ? "bg-dark/5 dark:bg-light/10 text-dark dark:text-light"
          : "text-dark/60 dark:text-light/60 hover:text-dark dark:hover:text-light"
      )}
    >
      #{name}
    </Link>
  );
};

export default Category;
