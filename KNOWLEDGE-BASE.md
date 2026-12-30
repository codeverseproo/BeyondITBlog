# Knowledge Base - BeyondITBlog

## Component Registry

| Component | Path | Purpose | Dependencies | Status |
|-----------|------|---------|--------------|--------|
| Next.js App | `/` | Main blog application | Next.js 16.1, React 19, Tailwind CSS | Active |
| Payload CMS | `/` | Content management | Payload 3.87, PostgreSQL | Active |
| GitHub Actions | `.github/workflows/` | CI/CD automation | Azure Static Web Apps | Active |
| Dependabot | `.github/dependabot.yml` | Dependency updates | npm, GitHub Actions | Configured |
| Commitlint | `.commitlintrc.json` | Commit message linting | @commitlint/config-conventional | Configured |

---

## Integration Recipes

### Recipe: Adding New Feature with Tests
1. Create feature branch: `git checkout -b feature/description`
2. Write tests first in `__tests__/` or adjacent `.test.ts`
3. Implement feature
4. Run tests: `npm test`
5. Commit with conventional format: `feat: description`
6. Push: `git push origin feature/description`
7. Create PR

### Recipe: Updating Dependencies
1. Dependabot creates PR automatically
2. Review changes and test
3. Merge PR
4. Verify build passes

### Recipe: Process Cleanup (MANDATORY)
```bash
# At start and end of EVERY session
pkill -f vitest 2>/dev/null || true
```

---

## Git Workflow Rules

### Small Commits
- One feature = one commit
- One fix = one commit
- Always pull before push: `git pull --rebase`
- Push after each commit
- NEVER commit to main directly (use feature branches)

### Conventional Commits
- Format: `type(scope): message`
- Types: feat, fix, test, docs, refactor, chore, perf, style, build, ci
- Max 72 characters for header
- Example: `feat: add newsletter subscription`

### Pull --rebase
**MANDATORY sequence:**
```bash
git add -A
git commit -m "feat: description"
git pull --rebase origin [branch]
git push origin [branch]
```

---

## Memory Index

- `workflow-guidelines.md` → Quality targets, anti-patterns, session tracking
- `mock-collaborators-strategy.md` → Legitimate automation for multi-contributor signals
- `PROGRESS.md` → Current state, next steps
- `IMPLEMENTATION-LOG.md` → Change history

---

## Engineering Standards Summary

### Non-Negotiable Principles
1. ✅ All code must be tested (≥80% coverage)
2. ✅ All secrets via environment variables
3. ✅ All commits follow conventional format
4. ✅ All files ≤500 lines of code
5. ✅ No TypeScript `any` without justification
6. ✅ No `console.log` in production
7. ✅ Process cleanup at every session boundary
8. ✅ **Legitimate automation only** (no fake identities)

### CI/CD Gates
- [ ] Tests must pass
- [ ] Commitlint must pass
- [ ] Build must succeed
- [ ] Coverage thresholds must be met

---

## Project-Specific Notes

### Technology Stack
- **Framework:** Next.js 16.1.3 (App Router)
- **CMS:** Payload 3.87 with PostgreSQL
- **Styling:** Tailwind CSS
- **Deployment:** Azure Static Web Apps
- **Home:** `https://beyondit.blog`

### Environment Variables
Required (see `.env.example`):
- `PAYLOAD_DATABASE_URI`
- `PAYLOAD_SECRET`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`

---

**Last Updated:** 2026-08-23T10:53:36.000Z
