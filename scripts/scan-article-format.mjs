// Scan every article's index.mdx for format problems (read-only report).
// Run: node scripts/scan-article-format.mjs [--json]
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{23F0}-\u{23FF}\u{2190}-\u{21FF}\u{2B50}\u{2728}\u{2699}\u{26A1}\u{231B}\u{23E9}-\u{23F3}]/u;
const root = path.resolve(process.cwd(), 'content/blogs');
const dirs = (await readdir(root)).sort();
const problems = {}; // type -> count
const perFile = [];
let totalWords = 0;

function count(type, file, detail) {
  problems[type] = (problems[type] || 0) + 1;
  perFile.push({ file, type, detail });
}

for (const dir of dirs) {
  const file = path.join(root, dir, 'index.mdx');
  let raw;
  try { raw = await readFile(file, 'utf8'); } catch { continue; }
  const rel = `content/blogs/${dir}/index.mdx`;
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const fm = fmMatch ? fmMatch[1] : '';
  const body = fmMatch ? raw.slice(fmMatch[0].length) : raw;
  const fmGet = (k) => { const m = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')); return m ? m[1].trim() : null; };

  // Frontmatter
  if (!fmGet('inShort')) count('missing-inShort', rel, 'no inShort field');
  else {
    const words = fmGet('inShort').replace(/["']/g, '').split(/\s+/).filter(Boolean).length;
    if (words < 40 || words > 60) count('inShort-word-count', rel, `${words} words (target 40-60)`);
  }
  if (!fmGet('imageAlt')) count('missing-imageAlt', rel, 'no imageAlt field');
  const desc = (fmGet('description') || '').replace(/^"|"$/g, '');
  if (desc.length < 140 || desc.length > 160) count('description-length', rel, `${desc.length} chars`);
  const title = (fmGet('title') || '').replace(/^"|"$/g, '');
  if (title.length > 60) count('title-long', rel, `${title.length} chars`);

  // Headings
  const headings = [...body.matchAll(/^(#{1,6})\s+(.+)$/gm)].map(m => ({ level: m[1].length, text: m[2].trim() }));
  const h1s = headings.filter(h => h.level === 1);
  if (h1s.length > 0) count('h1-in-body', rel, `${h1s.length} H1(s): ${h1s.map(h => h.text.slice(0, 40)).join(' | ')}`);
  let prev = 0;
  for (const h of headings) {
    if (prev && h.level > prev + 1) count('heading-jump', rel, `H${prev} -> H${h.level}: "${h.text.slice(0, 50)}"`);
    prev = h.level;
  }
  const words = body.replace(/[#*`>|[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
  totalWords += words;

  // TL;DR
  const tldr = headings.find(h => /tl;dr/i.test(h.text));
  if (!tldr) count('missing-tldr', rel, 'no TL;DR heading');
  else if (!/^##\s/.test(body.split('\n').find(l => /tl;dr/i.test(l)) || '')) count('tldr-not-h2', rel, `TL;DR is H${tldr.level}`);

  // Emoji (arrows -> kept: they are typographic, not emoji)
  const emojiHits = body.match(new RegExp(EMOJI.source, 'gu')) || [];
  const realEmoji = emojiHits.filter(e => e !== '→' && e !== '←' && e !== '↔');
  if (realEmoji.length) count('emoji-remaining', rel, `${realEmoji.length} emoji chars: ${[...new Set(realEmoji)].join(' ')}`);

  // Images without alt
  for (const m of body.matchAll(/!\[(.*?)\]\((.*?)\)/g)) {
    if (!m[1].trim()) count('image-no-alt', rel, m[2].slice(0, 60));
  }
  for (const m of body.matchAll(/<img([^>]*)>/g)) {
    if (!/alt=/.test(m[1])) count('raw-img-no-alt', rel, m[1].slice(0, 60));
  }
  // Code fences without language
  for (const m of body.matchAll(/^```\s*$/gm)) count('code-fence-no-lang', rel, 'bare ``` fence');
  // Links without text
  for (const m of body.matchAll(/\[\s*\]\([^)]*\)/g)) count('empty-link', rel, m[0].slice(0, 60));
  // Read-time mismatch: body table "NN minutes" vs computed words/200
  const computed = Math.max(1, Math.ceil(words / 200));
  const tableMin = body.match(/\|\s*(\d+)\s*minutes?\s*\|/);
  if (tableMin && Number(tableMin[1]) !== computed) count('readtime-mismatch', rel, `body says ${tableMin[1]} min, computed ${computed} min (${words} words)`);
  // Over-long paragraphs (>180 words in one paragraph)
  for (const para of body.split(/\n\s*\n/)) {
    const pw = para.replace(/[#*`>|[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
    if (pw > 180 && !para.trim().startsWith('|') && !para.trim().startsWith('```')) {
      count('long-paragraph', rel, `${pw} words in one paragraph: "${para.slice(0, 60).replace(/\n/g, ' ')}…"`);
      break;
    }
  }
  // Tables: rows with inconsistent column counts
  for (const block of body.matchAll(/(?:^\|.*\n)+/gm)) {
    const rows = block[0].trim().split('\n').filter(r => !/^\|[\s:|-]+\|$/.test(r));
    const counts = rows.map(r => (r.match(/\|/g) || []).length);
    if (new Set(counts).size > 1) count('table-uneven-columns', rel, `column counts ${[...new Set(counts)].join(', ')}`);
  }
  // Duplicate headings
  const seen = {};
  for (const h of headings) {
    const key = h.text.toLowerCase();
    if (seen[key]) count('duplicate-heading', rel, `"${h.text.slice(0, 50)}" x${seen[key] + 1}`);
    seen[key] = (seen[key] || 0) + 1;
  }
  // Empty sections: heading immediately followed by another heading
  const lines = body.split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    if (/^#{1,6}\s/.test(lines[i]) && /^#{1,6}\s/.test(lines[i + 1])) count('empty-section', rel, `"${lines[i].slice(0, 50)}" followed directly by a heading`);
  }
}

const total = Object.values(problems).reduce((a, b) => a + b, 0);
console.log(`Files scanned: ${dirs.length} | total words: ${totalWords} | problems: ${total}`);
console.log('\nBy type:');
for (const [k, v] of Object.entries(problems).sort((a, b) => b[1] - a[1])) console.log(`  ${String(v).padStart(4)}  ${k}`);
if (process.argv.includes('--json')) {
  const { writeFile } = await import('node:fs/promises');
  await writeFile('scripts/scan-article-format.json', JSON.stringify({ problems, perFile }, null, 2));
  console.log('\nFull per-file log: scripts/scan-article-format.json');
} else {
  console.log('\nPer-file (first 60):');
  for (const p of perFile.slice(0, 60)) console.log(`  ${p.file} :: ${p.type} :: ${p.detail}`);
  if (perFile.length > 60) console.log(`  ... and ${perFile.length - 60} more (run with --json for the full log)`);
}
