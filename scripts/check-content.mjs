// Phase 14 guards (PageSpeed Insights, 1 Jan 2027) — fail the build
// if any of these regress:
//
// 1. No raw-URL link text in MDX. A link whose visible text IS its
//    URL ("Links do not have descriptive text", SEO 92) — both the
//    `[https://…](https://…)` form and a bare URL as a table cell
//    (GFM autolinks it). Every link needs descriptive text.
// 2. No client-side ad DOM injection. AdInjector (MutationObserver +
//    setTimeout + createPortal into document.createElement'd divs)
//    is deleted; in-article ads are server-rendered by RenderMdx.
//    This guard fails if AdInjector comes back or a portal is used
//    for ad placement in the article/ad components.
// 3. Exactly one <main> landmark: the root layout owns it. A second
//    <main> in any page (or loading/error/not-found) would nest or
//    duplicate the landmark.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const failures = [];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

// Strip // line comments and /* */ block comments so a comment
// describing the old behaviour cannot trip the guard.
const stripComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => {
      const idx = line.indexOf("//");
      return idx === -1 ? line : line.slice(0, idx);
    })
    .join("\n");

// --- 1. Raw-URL link text in MDX ---------------------------------------
const RAW_URL_LINK = /\[[^\]]*https?:\/\/[^\]]*\]\(\s*https?:\/\/[^)]*\)/g;
// Bare URL as a table cell: `| https://…` (GFM autolinks the cell).
const BARE_URL_CELL = /^\s*\|[^|]*https?:\/\/[^\s|]+/;

for (const file of walk("content/blogs")) {
  if (!file.endsWith(".mdx")) continue;
  const rel = relative(process.cwd(), file).split("\\").join("/");
  const src = readFileSync(file, "utf8");
  const lines = src.split("\n");
  let inFence = false;
  lines.forEach((line, i) => {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    for (const m of line.matchAll(RAW_URL_LINK)) {
      failures.push(`${rel}:${i + 1}: raw URL as link text: ${m[0].slice(0, 80)}`);
    }
    if (BARE_URL_CELL.test(line) && !line.includes("[")) {
      failures.push(`${rel}:${i + 1}: bare URL in a table cell (autolinked with no descriptive text)`);
    }
  });
}

// --- 2. No client-side ad DOM injection ---------------------------------
if (existsSync("src/components/Blog/AdInjector.jsx")) {
  failures.push("src/components/Blog/AdInjector.jsx exists — in-article ads must be server-rendered by RenderMdx");
}
for (const file of [...walk("src/components/ads"), ...walk("src/components/Blog")]) {
  if (!/\.(js|jsx)$/.test(file)) continue;
  const rel = relative(process.cwd(), file).split("\\").join("/");
  const code = stripComments(readFileSync(file, "utf8"));
  if (code.includes("AdInjector")) {
    failures.push(`${rel}: references AdInjector — in-article ads must be server-rendered by RenderMdx`);
  }
  if (code.includes("createPortal")) {
    failures.push(`${rel}: uses createPortal — no client-side DOM injection for ad placements`);
  }
}

// --- 3. Exactly one <main> (owned by the root layout) --------------------
for (const file of walk("src/app")) {
  if (!/\.(js|jsx)$/.test(file)) continue;
  const rel = relative(process.cwd(), file).split("\\").join("/");
  if (rel === "src/app/layout.js") continue;
  const code = stripComments(readFileSync(file, "utf8"));
  if (/<main[\s>]/.test(code)) {
    failures.push(`${rel}: has its own <main> — the root layout owns the page's one <main> landmark; use a <div>`);
  }
}

if (failures.length > 0) {
  console.error("check:content FAILED:");
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log("check:content OK");
