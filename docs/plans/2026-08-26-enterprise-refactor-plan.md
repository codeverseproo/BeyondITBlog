# Implementation Plan: Enterprise-Grade Refactor of BeyondITBlog

- **Date:** 2026-08-26
- **Design:** [`docs/superpowers/specs/2026-08-26-enterprise-refactor-design.md`](../superpowers/specs/2026-08-26-enterprise-refactor-design.md)
- **Observed state:** [`docs/architecture/CODEMAP.md`](../architecture/CODEMAP.md)
- **Scope:** 12 phases · 30 steps · 25–30 commits
- **Orchestration:** oh-my-claudecode, max 4 concurrent subagents

## How to run this plan

Each step is self-contained and carries five things:

1. **Goal** — one sentence.
2. **OMC prompt** — copy the fenced block verbatim into Claude Code. It already contains
   the constraints, the file list, and the definition of done.
3. **Exit criteria** — what must be observably true.
4. **Verify** — the exact command. **Read its output.** Exit code 0 is not proof; wrappers
   and gateways exit 0 on failure.
5. **Commit** — the conventional-commit message for that slice.

### Rules that apply to every step

- **Never report a state you have not observed.** Run the command, read the real output.
- **Never silence a gate.** No `|| true`, no `continue-on-error`, no lowered threshold. A
  red gate has a cause — plumbing, a real violation, or a mis-specified gate. Diagnose
  which before fixing. Fixing one failure often unmasks the next; re-run to green
  end-to-end.
- **Fan-out ≤ 4 concurrent subagents.** Wider phases batch in waves.
- **Authoring and review are separate passes.** No agent approves its own work.
- **One commit = one domain slice + its tests.** Never mix formatting, refactor, and
  feature. Every commit green on all gates before it lands.
- Before editing after a resume or compaction, re-check `git status --short --branch` and
  the current working directory.

### The gate set

Referred to below as **THE GATES**. Run all of them; read each output.

```bash
npm run lint          # eslint . — after Step 1.1
npm run typecheck     # tsc --noEmit — after Step 1.4
npm run lint:size     # 300 LOC cap — after Step 1.6
npm test              # vitest run
npm run test:coverage  # threshold ratchet
npm run build         # must stay exit 0 throughout
npx commitlint --from=HEAD~1 --to=HEAD
npm audit --audit-level=high
```

---

# Phase 0 — Freeze and establish truth

No code changes. The purpose is a baseline that is measured rather than assumed, so every
later claim of improvement has something honest to compare against.

## Step 0.1 — Record the measured baseline

**Goal:** capture the real output of every gate into a committed baseline document.

```text
/oh-my-claudecode:execute

Create docs/architecture/BASELINE-2026-08-26.md. Do not change any source file,
test file, or config file — this step only records observations.

Run each command below, capture its FULL real output and its true exit code, and
paste both into the document under a heading per command. To get a true exit code,
redirect to a file first and echo $? immediately — do not pipe to head, because
then $? is head's status:

  npm run build            > /tmp/base-build.txt 2>&1;    echo "exit=$?"
  npm run lint             > /tmp/base-lint.txt 2>&1;     echo "exit=$?"
  npm test                 > /tmp/base-test.txt 2>&1;     echo "exit=$?"
  npx vitest run --dir test --coverage > /tmp/base-cov.txt 2>&1; echo "exit=$?"
  npm audit --audit-level=high > /tmp/base-audit.txt 2>&1; echo "exit=$?"
  grep -c '^SF:' coverage/lcov.info
  gh run list --limit 8
  git ls-files -s reado-ghost
  grep -rnE 'console\.' src | wc -l
  find src -name '*.js' -o -name '*.jsx' | xargs wc -l | sort -rn | head -20

Then add a "Baseline facts" table stating, as measured numbers:
  - build exit code and static pages generated
  - lint exit code and the exact error text
  - test exit code, passing count, failing files, unhandled rejection count
  - coverage percentages AND the count of files in lcov.info AND measured lines
    as a fraction of total source lines
  - CI status of the last 8 pushes
  - count of files over 300 LOC

Do not editorialise and do not fix anything. Record what is true today.
Report the numbers back to me.
```

**Exit criteria:** the document exists and every number in it came from a command run in
this step. No source, test, or config file modified.

**Verify:**
```bash
git status --short          # only the new doc under docs/
cat docs/architecture/BASELINE-2026-08-26.md
```

**Commit:** `docs(architecture): record measured pre-refactor gate baseline`

---

## Step 0.2 — Resolve the phantom submodule

**Goal:** `reado-ghost` is tracked as a gitlink (mode `160000`) with no `.gitmodules`
(STR-02). Fresh clones get an empty directory, and all three Azure workflows pass
`submodules: true`. Decide and act.

```text
/oh-my-claudecode:execute

Investigate and resolve STR-02, the phantom submodule.

Facts to confirm first, by command:
  git ls-files -s reado-ghost        # expect mode 160000
  ls -la reado-ghost
  cat .gitmodules 2>/dev/null || echo "NO .gitmodules"
  git log --oneline -- reado-ghost | head
  grep -rn "submodules" .github/workflows/

Then determine which of these is true and tell me which, with evidence:
  (a) it is a real dependency that needs a proper .gitmodules entry
  (b) it is abandoned and the gitlink should be removed from the index

Do NOT guess. If the git history shows it was never populated and no source file
imports from it (check with grep -rn "reado-ghost" src test scripts *.js *.json),
that is evidence for (b).

Implement whichever the evidence supports. If (b): remove the gitlink from the index
with `git rm --cached reado-ghost`, add the path to .gitignore if the directory
should stay locally, and confirm `git ls-files -s reado-ghost` returns nothing.

Then verify a clean checkout works:
  git clone --recurse-submodules . /tmp/clone-check 2>&1 | tail -20
  ls /tmp/clone-check

Report what you found and what you did.
```

**Exit criteria:** either a valid `.gitmodules` exists, or the gitlink is gone from the
index. A `--recurse-submodules` clone completes without error. Build still exits 0.

**Verify:**
```bash
git ls-files -s reado-ghost; echo "---"
git clone --recurse-submodules . /tmp/clone-check 2>&1 | tail -5
npm run build > /tmp/v.txt 2>&1; echo "build=$?"
```

**Commit:** `fix(ci): remove phantom reado-ghost gitlink with no .gitmodules`

---

## Step 0.3 — Reconcile the three Azure deployment workflows

**Goal:** three workflows deploy the same branch with conflicting `app_location` and
`output_location` (STR-12). One must win; the others go.

```text
/oh-my-claudecode:research

Read all three Azure Static Web Apps workflows and determine which one is the live
deployment:

  .github/workflows/azure-static-web-apps-gray-field-0aaf78910.yml   app_location=/    output_location=.next
  .github/workflows/azure-static-web-apps-kind-plant-0e951bb10.yml   app_location=/public  output_location=.next
  .github/workflows/azure-static-web-apps-nice-sea-00f006110.yml     app_location=/    output_location=""

Gather evidence:
  gh run list --limit 40 --json name,conclusion,createdAt,headBranch
  gh secret list 2>/dev/null || echo "cannot list secrets"
  grep -rn "AZURE_STATIC_WEB_APPS_API_TOKEN" .github/workflows/

Determine from run history which workflow last deployed successfully and which
API-token secrets actually exist. Report which is live and which two are dead,
with the evidence for each conclusion. Do not delete anything yet — this is a
read-only research step. If the evidence is inconclusive, say so plainly and list
exactly what I would need to check in the Azure portal.
```

Then, once the live one is identified:

```text
/oh-my-claudecode:execute

Delete the two dead Azure workflow files identified in the previous step. Keep only
the live one. In the surviving workflow:
  - set app_location and output_location to the values that match the actual Next.js
    build output (the build produces .next; confirm by reading next.config.js for
    output settings and checking what `npm run build` emits)
  - remove `submodules: true` now that STR-02 is resolved
  - do NOT add || true or continue-on-error anywhere

Verify the surviving workflow parses:
  for f in .github/workflows/*.yml; do python3 -c "import yaml,sys; yaml.safe_load(open('$f'))" && echo "OK $f"; done
```

**Exit criteria:** exactly one Azure workflow remains; all workflow YAML parses; no
`submodules: true`; no suppression flags introduced.

**Verify:**
```bash
ls .github/workflows/
grep -rn "submodules\|continue-on-error\|| true" .github/workflows/ || echo "CLEAN"
```

**Commit:** `ci(deploy): consolidate three conflicting Azure workflows into one`

---

## Step 0.4 — Remove dead files and stray artifacts

**Goal:** clear STR-08 and STR-09 so later phases are not searching through noise. Pure
deletion of unreferenced files, nothing else.

```text
/oh-my-claudecode:execute

Delete dead files. For EACH file below, first prove it is unreferenced before
deleting it — run `grep -rn "<basename>" src test scripts .github *.json *.js *.mjs`
and confirm no hit. Report any that ARE referenced instead of deleting them.

Candidates (STR-08):
  src/app/(about)/contactus/page - Copy.js
  .velite.bak.1779017412/          (2.3 MB stale backup)
  build_new.log  build_old.log
  table_new.txt  table_old.txt
  audit_tags.py  check_eng.py  check_tags.py

Duplicate RSS generators (STR-04) — only scripts/generate-rss.mjs is wired into
`npm run build`; confirm that by reading package.json, then delete the other two:
  scripts/generate-rss.js
  src/utils/generate-rss.js

Root legal HTML duplicating src/app/(about)/* (STR-07) — 158 KB. Confirm nothing
serves or imports them, then delete:
  privacy-policy.html  privacy-policy-content.html
  terms-and-conditions.html  terms-and-conditions-content.html
  disclaimer-content.html

Root markdown consolidation (STR-09) — 18 root .md files, 7 overlapping AD_* reports.
Move the historical AD_* reports into docs/reports/ rather than deleting them; keep
README.md, CHANGELOG.md, CONTRIBUTING.md, LICENSE, SECURITY.md, TECHNICAL_DEBT.md at
the root.

Then confirm nothing broke:
  npm run build > /tmp/v.txt 2>&1; echo "build=$?"; tail -20 /tmp/v.txt
  npm test > /tmp/t.txt 2>&1; echo "test=$?"

Report every file you deleted, every file you moved, and any candidate you did NOT
delete because it turned out to be referenced.
```

**Exit criteria:** build still exits 0. Test exit code unchanged from the Step 0.1
baseline (still 1 at this point — that is expected and gets fixed in P1). No file deleted
without a proof-of-non-reference.

**Verify:**
```bash
npm run build > /tmp/v.txt 2>&1; echo "build=$?"; grep -c "Generating static pages" /tmp/v.txt
ls *.md | wc -l; ls *.html 2>/dev/null || echo "no root html"
```

**Commit:** `chore: remove dead files, duplicate RSS generators, and stray artifacts`

---

# Phase 1 — Make the instruments real

The heart of the refactor. Nothing after this phase can be trusted until this phase is
green, because until now no gate in this repository has been able to fail.

## Step 1.1 — Make lint actually run

**Goal:** GATE-01. `npm run lint` exits 1 and has never linted a file, because `next lint`
was removed in Next.js 16 and the CLI reads `lint` as a directory argument.

```text
/oh-my-claudecode:execute

Fix GATE-01: `npm run lint` currently fails with
  "Invalid project directory provided, no such directory: <root>/lint"
because package.json has "lint": "next lint" and next lint was removed in Next.js 16
(installed: 16.3.2).

Do this:
1. Confirm the failure first: npm run lint > /tmp/l.txt 2>&1; echo "exit=$?"; cat /tmp/l.txt
2. Read BOTH existing configs: .eslintrc.json (legacy) and any eslint.config.* (flat).
   Report which one ESLint 9 is actually using.
3. Migrate to a single ESLint 9 flat config at eslint.config.mjs. Use
   @eslint/eslintrc FlatCompat to carry over the eslint-config-next rules, plus:
     - no-console: error   (this is what keeps SEC-06 fixed)
     - the Next.js core-web-vitals ruleset
   Delete .eslintrc.json once the flat config supersedes it.
4. Change the package.json script to: "lint": "eslint ."
   Add "lint:fix": "eslint . --fix"
5. Add .eslintignore equivalents into the flat config ignores: .next, .velite,
   coverage, public/sw.js, public/workbox-*.js, node_modules, out.

CRITICAL: the first honest run will report many real violations. That is the point —
lint has never run on this codebase. Do NOT add || true, do NOT set
continue-on-error, do NOT disable rules wholesale to get to zero. Instead:
  - report the violation count grouped by rule
  - fix the mechanical ones (formatting, unused imports)
  - for anything that needs a judgement call, list it for me and STOP

Verify:
  npm run lint > /tmp/l.txt 2>&1; echo "TRUE_EXIT=$?"; tail -40 /tmp/l.txt
```

**Exit criteria:** `eslint .` executes and reports on real files. Violation count is known
and grouped by rule. No suppression added. If violations remain, they are listed for a
decision rather than hidden.

**Verify:**
```bash
npm run lint > /tmp/l.txt 2>&1; echo "TRUE_EXIT=$?"; wc -l /tmp/l.txt; tail -30 /tmp/l.txt
grep -rn "|| true\|continue-on-error" package.json .github/workflows/ || echo "NO SUPPRESSION"
```

**Commit:** `fix(lint): replace removed next lint with ESLint 9 flat config`
(a second commit `style: fix lint violations surfaced by first honest lint run` follows if
mechanical fixes are needed)

---

## Step 1.2 — Stop vitest collecting OMC skill fixtures

**Goal:** GATE-06. vitest has no `include`, so it collects `.agents/skills/**/tests/*.test.mjs`
and `.claude/skills/**` — untracked fixtures unrelated to the product. Those are the 4
failing files.

```text
/oh-my-claudecode:execute

Fix GATE-06 and GATE-08 in vitest.config.js.

1. Prove the leak first:
     npm test > /tmp/t.txt 2>&1; echo "exit=$?"; grep -E "FAIL|\.agents|\.claude" /tmp/t.txt | head -20
2. Add an explicit include so only product tests are collected:
     include: ['test/**/*.{test,spec}.{js,jsx,ts,tsx}']
   and an explicit exclude for: node_modules, .next, .velite, coverage,
   '.agents/**', '.claude/**', 'out/**'.
3. Fix GATE-08 (the ESM-loaded-as-CJS warning) by renaming vitest.config.js to
   vitest.config.mts. Do NOT add "type": "module" to package.json — that would
   change module resolution for every .js file in the repo including next.config.js
   and the scripts, which is a much larger blast radius than this step's scope.
4. Leave the '@' alias exactly as it is (path.resolve(__dirname, './src')) — it is
   the convention we standardise on in Step 1.5.
5. Do NOT change any threshold value in this step.

Verify — the fixture failures must be gone, and the remaining failures must be
product-test failures only:
  npm test > /tmp/t.txt 2>&1; echo "TRUE_EXIT=$?"
  grep -E "Test Files|Tests |Unhandled" /tmp/t.txt
  grep -cE "\.agents|\.claude" /tmp/t.txt   # must be 0

Report the remaining failure count and the unhandled rejection count.
```

**Exit criteria:** zero collected files from `.agents/` or `.claude/`. No vitest ESM
warning. Remaining failures are product tests only (expected: the resilience unhandled
rejections, fixed next).

**Verify:**
```bash
npm test > /tmp/t.txt 2>&1; echo "TRUE_EXIT=$?"
grep -cE "\.agents|\.claude" /tmp/t.txt
grep -E "Test Files|Tests |Unhandled Error" /tmp/t.txt
```

**Commit:** `fix(test): scope vitest collection to test/ and drop ESM config warning`

---

## Step 1.3 — Fix the unhandled rejections in the resilience suite

**Goal:** GATE-07. 8–9 unhandled rejections come from `test/resilience.test.js` — unawaited
promises around `CircuitOpenError` (thrown at `src/lib/resilience.js:172`) and
`TimeoutError` (rejected at `:298`). They persist with the fixture leak excluded.

```text
/oh-my-claudecode:execute
agent: test-engineer

Fix GATE-07: test/resilience.test.js (1445 LOC) produces 8-9 unhandled promise
rejections. Root-cause them; do not paper over them.

1. Reproduce and identify precisely:
     npx vitest run test/resilience.test.js > /tmp/r.txt 2>&1; echo "exit=$?"
     grep -n -A12 "Unhandled" /tmp/r.txt
2. The two rejection sources in src/lib/resilience.js are:
     - CircuitOpenError thrown at line 172 (circuit breaker open path)
     - TimeoutError rejected at line 298 (withTimeout path)
   Read both call sites and read every test that exercises them.
3. Determine which is true for each rejection, and say which:
     (a) the TEST creates a promise it never awaits or never attaches a rejection
         handler to  -> fix the test with await expect(...).rejects.toThrow(...)
     (b) the SOURCE leaks a rejection that no caller can handle -> that is a real
         product bug; fix the source AND add a test pinning the fix
   Do not assume (a). A circuit breaker that leaks rejections in production is a
   real defect and would be finding-worthy.
4. Fix accordingly. Do NOT use try/catch swallowing, do NOT add
   process.on('unhandledRejection'), do NOT skip or .only any test.

Verify — zero unhandled rejections and zero failures:
  npx vitest run test/resilience.test.js > /tmp/r.txt 2>&1; echo "TRUE_EXIT=$?"
  grep -c "Unhandled" /tmp/r.txt      # must be 0
  npm test > /tmp/t.txt 2>&1; echo "FULL_EXIT=$?"; grep -E "Test Files|Tests " /tmp/t.txt

Report whether each rejection was a test defect or a source defect, with the
file:line evidence.
```

**Exit criteria:** `npm test` exits **0**. Zero unhandled rejections. No test skipped,
no `.only`, no rejection handler installed globally to hide the problem.

**Verify:**
```bash
npm test > /tmp/t.txt 2>&1; echo "TRUE_EXIT=$?"
grep -c "Unhandled" /tmp/t.txt
grep -rn "test.skip\|it.skip\|\.only(" test/ || echo "NO SKIPS"
```

**Commit:** `fix(test): resolve unhandled rejections in resilience suite`

---

## Step 1.4 — Install the TypeScript toolchain

**Goal:** TypeScript *tooling* must exist before the characterization tests in P3 so those
tests are authored as `.test.ts` once instead of written in JS and rewritten. No source
file is migrated in this step.

```text
/oh-my-claudecode:execute

Install the TypeScript toolchain WITHOUT migrating any source file. This step makes
it possible to author new .ts files; it does not convert existing ones.

1. Install: typescript, @types/react, @types/react-dom, @types/node,
   @typescript-eslint/parser, @typescript-eslint/eslint-plugin
2. Create tsconfig.json with:
     strict: true, noUncheckedIndexedAccess: true, noImplicitOverride: true,
     forceConsistentCasingInFileNames: true, esModuleInterop: true,
     skipLibCheck: true, moduleResolution: "bundler", jsx: "preserve",
     target: "ES2022", lib: ["dom","dom.iterable","ES2022"],
     allowJs: true, checkJs: false, noEmit: true,
     plugins: [{ name: "next" }],
     paths: { "@/*": ["./src/*"] },
     include: ["next-env.d.ts","**/*.ts","**/*.tsx",".next/types/**/*.ts"],
     exclude: ["node_modules",".next",".velite","coverage","out"]

   allowJs true + checkJs false is deliberate: the existing 113 .js modules keep
   compiling untouched while new .ts files are strictly checked. checkJs is not
   enabled and strictness is not relaxed later — instead files leave the allowJs
   population as they migrate in P5-P9.

3. Add scripts: "typecheck": "tsc --noEmit"
4. Wire @typescript-eslint into eslint.config.mjs for ts/tsx files only.
5. Do NOT delete jsconfig.json yet — that happens in Step 1.5 together with the
   alias unification, because deleting it alone would break the current @/src/*
   imports.
6. Do NOT rename a single existing source file in this step.

Verify:
  npx tsc --noEmit > /tmp/tc.txt 2>&1; echo "TRUE_EXIT=$?"; tail -30 /tmp/tc.txt
  npm run build > /tmp/b.txt 2>&1; echo "build=$?"
  npm test > /tmp/t.txt 2>&1; echo "test=$?"

All three must be 0. If tsc reports errors from .js files, checkJs is on when it
should be off — fix the config, do not add // @ts-nocheck to source files.
```

**Exit criteria:** `npm run typecheck` exits 0. `npm run build` exits 0. `npm test` exits 0.
Zero source files renamed.

**Verify:**
```bash
npx tsc --noEmit > /tmp/tc.txt 2>&1; echo "typecheck=$?"; tail -20 /tmp/tc.txt
npm run build > /tmp/b.txt 2>&1; echo "build=$?"
git status --short | grep -E '\.jsx?$' || echo "NO SOURCE FILES TOUCHED"
```

**Commit:** `build(ts): add TypeScript toolchain with strict tsconfig, no migration`

---

## Step 1.5 — Unify the `@` alias convention

**Goal:** STR-01, an S1 finding. `jsconfig.json` maps `@/*` → `./*` (so source imports read
`@/src/utils/...`) while `vitest.config` maps `@` → `./src` (so tests import
`@/components/...`). The same prefix means two different roots. Neither tool can resolve
the other's style.

```text
/oh-my-claudecode:execute
agent: executor
model: opus

Fix STR-01. Two incompatible @ alias conventions currently coexist:
  jsconfig.json      "@/*": ["./*"]        -> source writes @/src/utils/...
  vitest.config.mts  '@' -> ./src           -> tests write @/components/...

Standardise on ONE: @ -> ./src (already in tsconfig.json paths from Step 1.4, and
already what vitest uses). This is the convention that survives.

1. Inventory every affected import before changing anything:
     grep -rn "from ['\"]@/" src test | sed "s/.*from ['\"]//;s/['\"].*//" | sort | uniq -c | sort -rn
   Report the full list. Note which start with @/src/ (must be rewritten) and which
   already omit it (already correct).
2. Codemod all @/src/... imports to @/... across src/ and test/. Mechanical rewrite
   only — do not restructure or reformat anything else in those files.
3. Handle the content imports separately and carefully: imports of
   @/.velite/generated resolve OUTSIDE src/, so they cannot use the new @ alias.
   Convert them to a dedicated alias. Add to tsconfig paths:
     "#site/content": ["./.velite/generated/index.js"]
   and the matching alias in vitest.config.mts and next.config.js webpack resolve.
   All 8 modules that import the generated bundle use this alias.
4. Delete jsconfig.json. It is superseded by tsconfig.json and its stale
   contentlayer/generated path goes with it.
5. Confirm no import is left unresolvable in EITHER tool. tsc and vitest must both
   agree, which is the whole point of the step.

Verify — every one of these must be 0/green, and read each output:
  npx tsc --noEmit > /tmp/tc.txt 2>&1; echo "typecheck=$?"; tail -20 /tmp/tc.txt
  npm run build     > /tmp/b.txt  2>&1; echo "build=$?"; grep -c "Generating static pages" /tmp/b.txt
  npm test          > /tmp/t.txt  2>&1; echo "test=$?"; grep -E "Test Files|Tests " /tmp/t.txt
  npm run lint      > /tmp/l.txt  2>&1; echo "lint=$?"
  grep -rn "@/src/" src test && echo "STILL HAS OLD STYLE - FAIL" || echo "OK"
  test -f jsconfig.json && echo "jsconfig STILL EXISTS - FAIL" || echo "OK"

The build must still generate 201 static pages. If the page count changed, an import
now resolves to something different — stop and investigate.
```

**Exit criteria:** one alias convention. `jsconfig.json` gone. Zero `@/src/` imports.
typecheck, build, test, lint all green. Build still generates 201 pages.

**Verify:**
```bash
grep -rn "@/src/" src test && echo FAIL || echo "OK: single convention"
test -f jsconfig.json && echo FAIL || echo "OK: jsconfig removed"
npm run build > /tmp/b.txt 2>&1; echo "build=$?"; grep -o "201 static pages\|Generating static pages" /tmp/b.txt | tail -1
npm test > /tmp/t.txt 2>&1; echo "test=$?"
```

**Commit:** `refactor(imports): unify @ alias to ./src and remove jsconfig.json`

---

## Step 1.6 — Add the 300-LOC cap gate

**Goal:** make decision 2 real. Without an enforcing script, "300 LOC" is a wish.

```text
/oh-my-claudecode:execute

Create the file-size gate that enforces the 300 LOC cap.

1. Write scripts/check-file-size.mjs:
   - Reads the tracked file list from `git ls-files` (tracked files only, so
     generated and ignored output is never counted).
   - Filters to .ts, .tsx, .js, .jsx, .mjs under src/, test/, and scripts/.
   - Counts lines per file.
   - Prints every file over the limit, sorted descending, as `LOC\tpath`.
   - Exits 1 if any violation exists, 0 otherwise.
   - Limit comes from env MAX_LOC, defaulting to 300.
   - Supports an explicit allowlist file, .size-allowlist, with one path per line
     and a REQUIRED reason comment on the line above each entry. Any allowlist
     entry without a reason is itself a failure — the allowlist must not become a
     silent bypass.

2. Add scripts: "lint:size": "node scripts/check-file-size.mjs"

3. Run it and report the honest violation list. Expect 15 files:
   5 source (security.js 744, config.js 539, Icons.js 439, observability.js 378,
   resilience.js 363) and 10 test/script files (resilience.test.js 1445,
   security.test.js 1222, InArticleAd 991, HeaderAd 918, newsletter 902,
   ads/FirstPartyData 785, AdInjector 758, GoogleAdProvider 752,
   FirstPartyData 644, SidebarAd 563).

4. Seed .size-allowlist with exactly those 15 files, each with the reason
   "pending split in Phase 4 - see docs/plans/2026-08-26-enterprise-refactor-plan.md".
   The gate is therefore GREEN today and every new file is capped from now on.
   Phase 4 empties the allowlist entry by entry. Do NOT add anything else to it.

5. Add a unit test for the script itself: test/scripts/check-file-size.test.ts
   covering over-limit detection, under-limit pass, allowlist honouring, and
   allowlist-entry-without-reason rejection.

Verify:
  npm run lint:size > /tmp/s.txt 2>&1; echo "TRUE_EXIT=$?"; cat /tmp/s.txt
  MAX_LOC=100 npm run lint:size > /tmp/s2.txt 2>&1; echo "exit_at_100=$?"   # must be 1
  npm test > /tmp/t.txt 2>&1; echo "test=$?"

The MAX_LOC=100 run proving exit 1 is important: it demonstrates the gate can
actually fail. A gate that has never failed is not known to work.
```

**Exit criteria:** `npm run lint:size` exits 0 with the 15 known files allowlisted, and
provably exits 1 when the limit is tightened. Its own tests pass.

**Verify:**
```bash
npm run lint:size > /tmp/s.txt 2>&1; echo "size=$?"; cat /tmp/s.txt
MAX_LOC=100 npm run lint:size > /dev/null 2>&1; echo "must_be_1=$?"
wc -l < .size-allowlist
```

**Commit:** `build(ci): add CI-enforced 300 LOC file size gate`

---

## Step 1.7 — Enable whole-tree coverage measurement

**Goal:** GATE-03. Coverage reports 92.44% while measuring 9 of 113 modules, because
`coverage.all` is unset. This step makes the number honest — which means it will drop hard.

```text
/oh-my-claudecode:execute

Fix GATE-03: make the coverage number describe this codebase instead of 8% of it.

1. Prove the current state first:
     npx vitest run --dir test --coverage > /tmp/c.txt 2>&1
     grep -E "Statements|Branches|Functions|Lines" /tmp/c.txt
     grep -c '^SF:' coverage/lcov.info      # expect 9
   Report: 9 files measured, 514 lines, against ~11,000 source lines.

2. In vitest.config.mts coverage config set:
     all: true
     include: ['src/**/*.{js,jsx,ts,tsx}']
     exclude: ['src/**/*.d.ts', 'src/app/**/layout.js', '**/*.config.*',
               'src/components/Icons.js']
   Justify each exclude in a comment. Do not exclude anything merely because it is
   untested — that would recreate the exact defect we are fixing.

3. Re-run and report the REAL number. It will be roughly 4-5% of lines. That is the
   truth and it is the point of this step.

4. Set the thresholds to just BELOW the newly measured real values, so the gate is
   green today and cannot regress. Record the measured value next to each threshold
   in a comment, with today's date.

   CRITICAL: this is the ratchet baseline, not a target. Phases 3-9 raise it as
   coverage genuinely improves. It is NEVER lowered to make a build pass. Write that
   rule as a comment directly above the thresholds block.

5. Add "test:coverage": "vitest run --coverage" if not already exact.

Verify:
  npm run test:coverage > /tmp/c.txt 2>&1; echo "TRUE_EXIT=$?"
  grep -E "Statements|Branches|Functions|Lines|threshold" /tmp/c.txt
  grep -c '^SF:' coverage/lcov.info    # must now be ~110, not 9

Report the before/after file count and the before/after percentages side by side.
```

**Exit criteria:** `lcov.info` contains ~110 `SF:` entries rather than 9. The reported
percentage reflects the whole tree. Thresholds sit just below measured reality with the
ratchet rule written in the config. Gate exits 0.

**Verify:**
```bash
npm run test:coverage > /tmp/c.txt 2>&1; echo "coverage=$?"
grep -c '^SF:' coverage/lcov.info
grep -E "Statements|Branches|Functions|Lines" /tmp/c.txt
```

**Commit:** `test(coverage): measure whole tree and set honest ratchet baseline`

---

## Step 1.8 — Make CI gates bite

**Goal:** GATE-02 and GATE-04. Remove every suppression and get CI green for the first
time in at least 8 pushes.

```text
/oh-my-claudecode:execute

Fix GATE-02 and GATE-04 in .github/workflows/ci.yml.

1. Show the current suppressions:
     grep -n "|| true\|continue-on-error" .github/workflows/*.yml

2. Remove EVERY `|| true` and EVERY `continue-on-error: true` from the lint step,
   the coverage step, and anywhere else they appear on lint, test, coverage, or
   audit. This is a hard global standard: a gate that cannot fail is not a gate.

3. Restructure ci.yml so the full gate set runs, each as its own named step so a
   failure names itself in the UI:
     npm ci
     npm run lint
     npm run typecheck
     npm run lint:size
     npm test
     npm run test:coverage
     npm run build
     npm audit --audit-level=high
   Add a commitlint job for PRs (there is already a Lint Commit Messages workflow —
   read it first and fix it rather than duplicating it; it is currently failing).

4. Pin action versions to major tags, use actions/setup-node with cache: 'npm', and
   set a concurrency group cancelling in-progress runs per ref.

5. GATE-04: the last 8 pushes to master failed in both CI and Lint Commit Messages.
   Read the actual failure logs before assuming this step fixes them:
     gh run list --limit 8
     gh run view <most-recent-failed-id> --log-failed | tail -60
   Diagnose whether each failure was plumbing, a real violation, or a mis-specified
   gate — the three causes — and fix accordingly. Report which it was.

Verify locally first, then on CI. All must be 0:
  for g in lint typecheck lint:size test test:coverage build; do
    npm run $g > /tmp/g-$g.txt 2>&1; echo "$g=$?"
  done
  npm audit --audit-level=high > /tmp/g-audit.txt 2>&1; echo "audit=$?"

Then push and read the real CI result — do not assume it passed:
  gh run watch
  gh run list --limit 1
```

**Exit criteria:** zero suppression flags anywhere in `.github/workflows/`. All 8 gates
pass locally with observed output. CI is green on the real run, confirmed by reading
`gh run list`.

**Verify:**
```bash
grep -rn "|| true\|continue-on-error" .github/workflows/ && echo "FAIL" || echo "OK: no suppression"
gh run list --limit 1
```

**Commit:** `ci: remove all gate suppressions and enforce full gate set`

---

## Step 1.9 — Phase 1 review pass

**Goal:** independent review. Nothing that reviews its own work counts as reviewed.

```text
/oh-my-claudecode:review

Review Phase 1 of the enterprise refactor (Steps 1.1-1.8) against
docs/superpowers/specs/2026-08-26-enterprise-refactor-design.md.

Use code-reviewer and critic in separate lanes. Do not accept any claim in a commit
message without re-running the command yourself and reading the output.

Check specifically:
1. Does `npm run lint` genuinely lint files? Prove it — introduce a deliberate
   violation in a scratch file, confirm lint fails, then remove the scratch file.
2. Does `npm run lint:size` genuinely fail on an over-limit file? Prove it the same
   way.
3. Does the coverage gate genuinely fail below threshold? Prove it by temporarily
   raising the threshold, observing the failure, and restoring it.
4. Is .size-allowlist limited to exactly the 15 known files, each with a reason?
5. Is there ANY `|| true`, `continue-on-error`, `test.skip`, `.only`, `@ts-nocheck`,
   `eslint-disable` without a justifying comment, or lowered threshold anywhere in
   the diff? Each is a blocker, not a note.
6. Is there any TODO/FIXME/placeholder left behind? Blocker.
7. Did the build's static page count stay at 201?

Report findings with severity and file:line. If any gate cannot be proven to fail
when it should, that is S1 — say so plainly.
```

**Exit criteria:** every gate demonstrated capable of failing. Zero S1/S2 findings open.
Any finding either fixed or explicitly recorded with the reason.

**Verify:**
```bash
git log --oneline master..HEAD 2>/dev/null || git log --oneline -12
grep -rn "|| true\|continue-on-error\|@ts-nocheck\|\.only(" src test .github package.json || echo CLEAN
grep -rn "TODO\|FIXME" src test | grep -v node_modules || echo "NO PLACEHOLDERS"
```

**Commit:** none if clean; otherwise one focused fix commit per finding.

---
