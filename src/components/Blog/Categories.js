import { slug } from "@/src/utils/slug";
import React from "react";
import Category from "./Category";

// Department nav (Phase 12 spec §5.1): hairline tabs, not pills —
// active = accent text + accent underline, nothing else. Scrolls
// horizontally on phone instead of wrapping into a chip cloud.
const Categories = ({ categories, labels = {}, currentSlug }) => {
  return (
    <nav className="mt-6 border-b border-border flex items-start overflow-x-auto" aria-label="Departments">
      {categories.map((cat) => (
        <Category
          key={cat}
          link={`/categories/${cat}`}
          name={labels[cat] || cat}
          active={currentSlug === slug(cat)}
        />
      ))}
    </nav>
  );
};

export default Categories;
