// Mechanical article-format fixes (Phase 6). Content/words are NOT
// rewritten — only format: code-fence handling, heading levels, imageAlt.
// Run: node scripts/fix-article-format.mjs [--apply]
// Default is a dry run that prints what WOULD change and writes the log.
// The log is written in both modes: scripts/fix-article-format-log.json
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
const root = path.resolve(process.cwd(), 'content/blogs');
const dirs = (await readdir(root)).sort();
const log = { mode: APPLY ? 'apply' : 'dry-run', files: {} };

function langFor(content) {
  const t = content;
  if (/^\s*(npm|npx|yarn|pnpm|pip|pip3|brew|curl|wget|git|docker|kubectl|chmod|cd |ls |mkdir|ssh|openssl)\b/m.test(t)) return 'bash';
  if (/\b(import|export)\b/.test(t) && /<\w+\s/.test(t)) return 'tsx';
  if (/^\s*#include\b/m.test(t) || /\bint\s+\w+\s*\(/m.test(t)) return 'c';
  if (/\b(generator|datasource|model)\s+\w+\s*\{/m.test(t)) return 'prisma';
  if (/^\s*[{"]/.test(t.trim()) && /":\s/.test(t)) return 'json';
  if (/^\s*\$\s/m.test(t) && !/^\s*(const|let|import|function)/m.test(t)) return 'bash';
  if (/^\s*def\s+\w+\s*\(/m.test(t) || /^\s*import\s+\w+\s*$/m.test(t)) return 'python';
  if (/^\s*SELECT\b|^\s*CREATE TABLE\b/im.test(t)) return 'sql';
  if (/^\s*<\?xml|^\s*<!DOCTYPE|^\s*<html|^\s*<script|^\s*<!--/m.test(t)) return 'html';
  if (/^\s*\{[\s\S]*"\w+":/m.test(t) && /^\s*\}/m.test(t)) return 'json';
  if (/\b(import|export|require|module\.exports)\b/.test(t)) return 'typescript';
  if (/^\s*(const|let|var|function|class|return|if\s*\()/m.test(t)) return 'javascript';
  if (/^\s*(interface|type|enum)\s+\w+/m.test(t)) return 'typescript';
  if (/^\s*(#[a-z-]+:|\w+:\s+\S)/m.test(t) && /^\s*\w+:/m.test(t)) return 'yaml';
  return 'text';
}

function classify(content) {
  const lines = content.split('\n').filter(l => l.trim());
  if (lines.length === 0) return 'empty';
  const t = content;
  const mdMarks = (t.match(/\*\*[^*]+\*\*|^[-*]\s+\S|^#{1,6}\s|\[.*?\]\(.*?\)/gm) || []).length;
  const sentences = (t.match(/[A-Z][a-z]{2,}\s+[a-z]+\s+[a-z]+\s+[a-z]+/g) || []).length;
  const codeStart = /^\s*(\/\/|\/\*|import |export |const |let |var |function |class |def |npm |npx |curl |git |docker |\$ |<\?xml|<!DOCTYPE|<script|<\w+[^>]*>|#\s*!|#include)/m.test(t);
  const apiExample = /^\s*(GET|POST|PUT|DELETE|PATCH)\s+\//m.test(t) || /^\s*\/[a-z0-9][a-z0-9_/-]*(\s|\(|$)/m.test(t); // not // comments
  const hasJsxTag = /^\s*<(div|span|img|table|a|button|AdSlot|JsonLd|ChapterNavigation|Image|Link|Blockquote)\b/m.test(t);
  const hasBraceExpr = /^\s*\{[^\n}]*\}/m.test(t); // single-line {…} only — [^}] spans newlines
  if (/[┌│└─]{2,}/.test(t) && sentences < 2) return 'ascii-diagram';
  if (/^\s*[{"]/.test(t.trim()) && /":\s/.test(t)) return 'code'; // JSON object
  // JSX tags are only a keep-fenced risk when the block has no code
  // keywords (raw HTML meant as literal output). With import/function/
  // const it is TSX code and is labelled as such.
  if (hasJsxTag && !/\b(import|export|function|const|return|useState)\b/.test(t)) return 'keep-fenced-text';
  if (hasBraceExpr && !/\b(import|export|function|const|return|useState)\b/.test(t)) return 'keep-fenced-text'; // lone {…} expression, no code around it
  if (codeStart && mdMarks < 3) return 'code';
  if (apiExample && sentences < 2) return 'keep-fenced-text';
  if (mdMarks >= 3 || sentences >= 4) return 'prose-callout';
  if (/\b(import|export|const|function|require)\b/.test(t) && sentences < 2) return 'code';
  // Short plain prose with no code signals at all: a sentence or two of
  // ordinary text trapped in a fence (e.g. "I use SQLite for local dev
  // because it's simple."). Unwrap it. Sentence detection is line-based
  // (a capitalised line with 4+ words ending in . ! ?) because the old
  // word regex missed CamelCase words like PostgreSQL / SQLite.
  const proseLines = t.split('\n').filter(l => /[A-Z][^.!?\n]{15,}[.!?]/.test(l) || /[A-Z][\w'’,-]+(\s+[\w'’,-]+){4,}/.test(l)).length;
  if (proseLines >= 1 && !codeStart && !/[{}$`]/.test(t.replace(/`[^`]*`/g, ''))) return 'prose-callout';
  if (sentences >= 2) return 'prose-callout';
  if (/^#{1,6}\s/m.test(t)) return 'prose-callout';
  return 'keep-fenced-text';
}

for (const dir of dirs) {
  const rel = `content/blogs/${dir}/index.mdx`;
  const file = path.join(root, dir, 'index.mdx');
  let raw;
  try { raw = await readFile(file, 'utf8'); } catch { continue; }
  const changes = [];
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fmMatch) continue;
  const fm = fmMatch[1];
  let body = raw.slice(fmMatch[0].length);
  const fmGet = (k) => { const m = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')); return m ? m[1].trim() : null; };

  // --- 1. imageAlt from title ---
  let newFm = fm;
  if (!fmGet('imageAlt')) {
    const title = (fmGet('title') || '').replace(/^"|"$/g, '').replace(/"/g, "'");
    const imageLine = fm.match(/^image:.*$/m);
    if (imageLine) {
      newFm = fm.replace(imageLine[0], `${imageLine[0]}\nimageAlt: "${title}"`);
      changes.push(`imageAlt added (from title: "${title.slice(0, 50)}")`);
    }
  }

  // --- 2. Fences + headings (fence-aware line walk) ---
  const lines = body.split('\n');
  const out = [];
  let inFence = false;
  let fenceOpener = '';
  let fenceBuf = [];
  let prevHeading = 0;
  const flushFence = () => {
    const content = fenceBuf.join('\n');
    const kind = classify(content);
    if (kind === 'empty') {
      changes.push('empty code fence removed');
    } else if (kind === 'code') {
      const lang = langFor(content);
      out.push('```' + lang, ...fenceBuf, '```');
      changes.push(`bare code fence labelled ${lang}`);
    } else if (kind === 'ascii-diagram') {
      out.push('```text', ...fenceBuf, '```');
      changes.push('ASCII diagram fence labelled text');
    } else if (kind === 'prose-callout') {
      // Prose trapped in a code fence renders as monospace, unwrapped,
      // unreadable. Unwrap it so it renders as normal article text.
      out.push(...fenceBuf);
      changes.push(`prose callout unwrapped from code fence (${fenceBuf.filter(l => l.trim()).length} lines)`);
    } else {
      out.push('```text', ...fenceBuf, '```');
      changes.push('unclassified fence labelled text (kept fenced for safety)');
    }
    fenceBuf = [];
  };
  for (const line of lines) {
    // A fence opens on any line starting with ``` — including labelled
    // fences and rehype-pretty-code meta (```showLineNumbers {...}).
    // Labelled fences pass through untouched (their content is never
    // mistaken for headings or prose).
    if (!inFence && /^```/.test(line.trim())) {
      const opener = line.trim();
      if (opener === '```') { inFence = true; fenceOpener = opener; fenceBuf = []; continue; }
      // labelled fence: copy through verbatim until its closing fence
      inFence = true; fenceOpener = opener; fenceBuf = []; out.push(line); continue;
    }
    if (inFence && line.trim() === '```') {
      if (fenceOpener === '```') { inFence = false; flushFence(); continue; }
      inFence = false; out.push(line); fenceBuf = []; continue;
    }
    if (inFence) {
      if (fenceOpener === '```') fenceBuf.push(line);
      else out.push(line);
      continue;
    }
    // Heading-level cap: never jump more than one level deeper than the
    // previous heading (H2 -> H4 becomes H3, etc.). Words unchanged.
    const hm = line.match(/^(#{1,6})(\s+.*)$/);
    if (hm) {
      let level = hm[1].length;
      if (prevHeading && level > prevHeading + 1) {
        const fixed = prevHeading + 1;
        out.push('#'.repeat(fixed) + hm[2]);
        changes.push(`heading demoted H${level} -> H${fixed}: "${hm[2].trim().slice(0, 50)}"`);
        level = fixed;
      } else {
        out.push(line);
      }
      prevHeading = level;
      continue;
    }
    out.push(line);
  }
  if (inFence) {
    if (fenceOpener === '```') { out.push('```', ...fenceBuf); changes.push('WARNING: unclosed bare fence left as-is'); }
    else { out.push(...fenceBuf); changes.push('WARNING: unclosed labelled fence left as-is'); }
  }
  body = out.join('\n');

  if (changes.length) {
    log.files[rel] = changes;
    if (APPLY) {
      await writeFile(file, `---\n${newFm}\n---\n${body}`);
    }
  }
}

const totalFiles = Object.keys(log.files).length;
const totalChanges = Object.values(log.files).flat().length;
console.log(`${APPLY ? 'APPLIED' : 'DRY RUN'}: ${totalChanges} changes in ${totalFiles} files`);
const byType = {};
for (const changes of Object.values(log.files)) {
  for (const c of changes) {
    const k = c.replace(/\(.*/, '').replace(/:.*/, '').trim();
    byType[k] = (byType[k] || 0) + 1;
  }
}
for (const [k, v] of Object.entries(byType).sort((a, b) => b[1] - a[1])) console.log(`  ${String(v).padStart(4)}  ${k}`);
await writeFile('scripts/fix-article-format-log.json', JSON.stringify(log, null, 2));
console.log('Log: scripts/fix-article-format-log.json');
