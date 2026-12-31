"use client";
import dynamic from "next/dynamic";

export const CurrentTaxSavingsCalculator = dynamic(
  () => import("./finance/CurrentTaxSavingsCalculator"),
  { ssr: false }
);

export const TaxBracketAnalysisTool = dynamic(
  () => import("./finance/TaxBracketAnalysisTool"),
  { ssr: false }
);

export const RetirementContributionPlanner = dynamic(
  () => import("./finance/RetirementContributionPlanner"),
  { ssr: false }
);
