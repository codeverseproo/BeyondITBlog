"use client";

import dynamic from "next/dynamic";

// Phase 14: the three finance calculators are the site's only
// framer-motion users (~141 KB raw across two chunks), and they are
// used by exactly one post (035-finance1). They used to be
// `dynamic()`-imported directly from the server-only MdxContent,
// which put framer-motion in EVERY article page's client manifest —
// PageSpeed Insights flagged the chunks as unused JavaScript on the
// Idea 02 page, which renders no calculator at all.
//
// This client wrapper dynamic-imports them with `ssr: false`, so the
// calculator code (and framer-motion) is fetched only when an MDX
// body actually renders one. The tools are interactive widgets below
// the fold; rendering them after hydration instead of in the SSR
// HTML costs nothing — there is no layout shift because the wrapper
// reserves its own space only when mounted, and the calculators
// render nothing server-side today either (they are client-only
// interactive tools).
const CurrentTaxSavingsCalculator = dynamic(
  () => import("../algoviz/finance/CurrentTaxSavingsCalculator"),
  { ssr: false }
);
const TaxBracketAnalysisTool = dynamic(
  () => import("../algoviz/finance/TaxBracketAnalysisTool"),
  { ssr: false }
);
const RetirementContributionPlanner = dynamic(
  () => import("../algoviz/finance/RetirementContributionPlanner"),
  { ssr: false }
);

const CALCULATORS = {
  CurrentTaxSavingsCalculator,
  TaxBracketAnalysisTool,
  RetirementContributionPlanner,
};

/**
 * Renders one finance calculator by MDX component name. Unknown names
 * render nothing (the MDX mapping only ever passes the three known
 * names — see MdxContent).
 */
export default function CalculatorSlot({ name, ...props }) {
  const Calculator = CALCULATORS[name];
  if (!Calculator) return null;
  return <Calculator {...props} />;
}
