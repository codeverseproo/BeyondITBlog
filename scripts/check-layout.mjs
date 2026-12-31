// No-distribution lint (Phase 12 spec §11 guard 1 — the Phase 11
// lesson, enforced). Fails the build if `justify-between`,
// `items-stretch` or `flex-1` appears in any file under
// src/components/Home/ or src/components/Issue/: those utilities
// distribute a short list across a taller neighbour, which is how the
// Phase 11 stretch bug happened. Every list is content-height with
// one fixed gap instead.
//
// Allow-list (both documented, neither a list distribution):
//   - SectionHeader: `justify-between` for the title + link baseline.
//   - SubscribeBand: `justify-between` for the two-column band gutter.
//
// Comments count too — do not even mention a banned token in a
// comment inside these folders; the old files did, and it tripped
// the first version of this check.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["src/components/Home", "src/components/Issue"];
const BANNED = ["justify-between", "items-stretch", "flex-1"];
// file -> set of allowed tokens
const ALLOW = new Map([
  ["src/components/Home/SectionHeader.js", new Set(["justify-between"])],
  ["src/components/Home/SubscribeBand.jsx", new Set(["justify-between"])],
]);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(js|jsx|ts|tsx)$/.test(entry)) out.push(path);
  }
  return out;
}

const failures = [];
for (const root of ROOTS) {
  let files = [];
  try {
    files = walk(root);
  } catch {
    continue; // root does not exist yet — nothing to check
  }
  for (const file of files) {
    const rel = relative(process.cwd(), file).split("\\").join("/");
    const allowed = ALLOW.get(rel) || new Set();
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const token of BANNED) {
        if (allowed.has(token)) continue;
        if (line.includes(token)) {
          failures.push(`${rel}:${i + 1}: banned distribution class \`${token}\``);
        }
      }
    });
  }
}

if (failures.length > 0) {
  console.error("check:layout FAILED — distribution utilities in Home/Issue components:");
  for (const failure of failures) console.error(`  ${failure}`);
  console.error("Lists must be content-height with one fixed gap (Phase 12 spec §1.5).");
  process.exit(1);
}
console.log("check:layout OK");
