import { slug as githubSlug } from "github-slugger";

export function slug(str) {
  if (!str) return "";
  // Replace & with "and" before slugifying to avoid double dashes
  return githubSlug(str.replace(/&/g, "and"));
}
