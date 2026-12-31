import Link from "next/link";
import React from "react";
import { LayerDiagram } from "@/src/components/Blog/Diagram";

// Centre spread (Phase 12 spec §3.4): the lead essay's framework as a
// full-width figure — the existing Diagram Layer component with the
// framework from frontmatter (`framework` / `frameworkShort` /
// `frameworkLayers`), followed by one sentence from the essay's own
// text. The outermost layer (first in the list — Layer 4 here) is the
// diagram's single accent highlight. If the lead carries no framework
// the spread is omitted entirely — same rule as Phase 10's
// FrameworkPanel. No other decoration.
const FrameworkSpread = ({ blog }) => {
  if (!blog || !blog.framework || !blog.frameworkLayers?.length) {
    return null;
  }
  const layers = blog.frameworkLayers.map((layer) => ({
    number: layer.number,
    title: layer.title,
    detail: layer.detail,
  }));
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Framework from the feature">
      <div className="bg-card border border-border p-6 sm:p-8">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
          The framework — from the feature
        </p>
        <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light mt-2">
          {blog.framework}
        </h2>
        <LayerDiagram title={blog.framework} layers={layers} highlight={layers[0].number} hideCaption />
        {blog.frameworkShort && (
          <p className="text-base text-ink-soft leading-relaxed max-w-[720px] -mt-2">
            {blog.frameworkShort}
          </p>
        )}
        <p className="mt-5">
          <Link href={blog.url} className="link-sweep text-accent font-semibold text-sm">
            See the framework in the essay →
          </Link>
        </p>
      </div>
    </section>
  );
};

export default FrameworkSpread;
