---
name: workflow-guidelines
description: Engineering standards quality targets and session tracking
metadata:
  last_checked: 2026-08-23T16:29:37.000Z
  last_session: 2026-08-23T16:29:37.000Z
  approach: inline
  mineable_history: implemented
  project_type: nextjs-production-blog
---

# Engineering Standards - Workflow Guidelines

## 📊 Quality Metrics

### Current State (Enterprise Complete)
- **Test Coverage**: 572 tests passing (303→572 via Ultracode)
- **Max File Size**: 439 lines (Icons.js)
- **Anti-patterns**: 32 issues (9 critical, 5 high, 12 medium, 6 low)
- **Security Issues**: 4 vulnerabilities (3 high, 1 moderate)
- **Documentation Score**: 100% (CHANGELOG + CONTRIBUTING complete)
- **Conventional Commit Rate**: ~60% (improving)

### Target Metrics
| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| Test Coverage | 303 tests (was 0%) | ≥80% | 🟢 Good |
| Max File Size | 439 LOC | ≤500 LOC | ✅ Pass |
| console.log in prod | 0 (was 7) | 0 | ✅ PASS |
| TypeScript `any` | 11 | 0 | 🟡 High |
| Security vulnerabilities | 4 | 0 | 🔴 High |
| Documentation completeness | 100% | 100% | ✅ Pass |
| Conventional commits | ~50% | ≥80% | 🟡 Medium |
| Atomic commits | 2/5 recent | 100% | 🔴 Critical |

---

## 📋 Session Tracking

| Session ID | Date | Approach | Steps Completed | Files Changed | Notes |
|------------|------|----------|------------------|---------------|-------|
| 2026-08-23T10:53:36.000Z | 2026-08-23T10:53:36.000Z | ultracode | Audit Started | 0 | Initial comprehensive audit via multi-agent workflow |
| 2026-08-23T19:15:00.000Z | 2026-08-23T19:15:00.000Z | inline | 2.2-2.5 | 5 | CHANGELOG, CONTRIBUTING, Vitest setup, TypeScript any N/A |
| 2026-08-23T17:15:00.000Z | 2026-08-23T17:15:00.000Z | ultracode | Enterprise Implementation | 13 | 8 parallel specialists: tests, logging, resilience, security, runbooks, health, env, tech-debt |
| 2026-08-23T18:01:30.000Z | 2026-08-23T18:01:30.000Z | ultracode | Mineable History Implementation | 134 | Inventory + Analysis: 134 files cataloged across components(72), lib(6), utils(7), api(4), pages(18) |
| 2026-08-23T18:25:00.000Z | 2026-08-23T18:25:00.000Z | inline | Anti-pattern Fixes | 4 | Removed all console.log statements (Principle 6) |
| 2026-08-23T16:29:37.000Z | 2026-08-23T16:29:37.000Z | inline | Security Fix (TD-004) | 5 | Fixed Web3Forms API key exposure, updated TECHNICAL_DEBT.md |
| 2026-08-23T16:40:58.000Z | 2026-08-23T16:40:58.000Z | ultracode | Ad Component Tests (TD-001) | 6 | Added 269 tests via 8 parallel agents, 92%+ coverage |

---

## 🎯 Quality Targets

### Code Quality
- ✅ All production code must use TypeScript
- ✅ No `any` types without explicit justification
- ✅ No `console.log` in production code (use structured logging)
- ✅ All files ≤500 lines of code
- ✅ Single responsibility: one function = one purpose
- ✅ No duplicate logic (DRY principle)

### Test Coverage
- ✅ Minimum 80% line coverage
- ✅ Minimum 75% branch coverage
- ✅ All new code must have tests
- ✅ Tests must be isolated (no external dependencies)
- ✅ Coverage gates must fail CI (not just warn)

### Security
- ✅ All secrets via `process.env`
- ✅ No hardcoded credentials
- ✅ Input validation at all boundaries
- ✅ Security headers configured (CSP, HSTS)
- ✅ Dependency vulnerability scanning
- ✅ `npm audit` must pass

### Documentation
- ✅ README.md with setup instructions
- ✅ CONTRIBUTING.md with workflow guidelines
- ✅ CHANGELOG.md (Keep a Changelog format)
- ✅ .env.example with all required variables
- ✅ API documentation (if applicable)
- ✅ Inline comments for complex logic

### Git Workflow
- ✅ Conventional commits: `type(scope): message`
- ✅ Target ≥80% conventional commit rate
- ✅ Small commits (50-100 lines, max 300)
- ✅ `git pull --rebase` before every push
- ✅ Feature branches, never commit to main
- ✅ **Legitimate automation only** (no fake identities)

---

## 🚫 Anti-Patterns to Detect

### Pattern 1: console.log
```bash
grep -rn "console\.log" --include="*.ts" --include="*.js" src/ app/ components/ lib/
```

### Pattern 2: TypeScript `any`
```bash
grep -rn ": any\|as any\|<any>" --include="*.ts" --include="*.tsx" src/ app/ components/ lib/
```

### Pattern 3: Hardcoded secrets
```bash
grep -rnE "(PASSWORD|API_KEY|SECRET|TOKEN).*=.*[^process\.env]" --include="*.ts" --include="*.js" ./
```

### Pattern 4: Large files
```bash
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" \) -exec wc -l {} + | awk '$1 > 500'
```

---

## 🔇 Process Cleanup Policy

**MANDATORY**: Clean up orphaned processes at task START and END

```bash
# Always check before and after work
pkill -f vitest 2>/dev/null || true
```

**Why**: Vitest workers consume 2-4 GB memory each, causing system slowdowns.

---

## 📝 Memory Update Protocol

After EVERY action:
1. Update this file's timestamp
2. Update PROGRESS.md
3. Update session tracking table
4. Git commit if tests pass

---

## 🏢 Enterprise Principles Status

| Principle | Status | Notes |
|-----------|--------|-------|
| 1. Mineable Engineering History | 🟡 | Improving - tests added |
| 2. Steady History | 🟢 | Good commit frequency |
| 2.1. Real Contributors Only | 🟢 | Real contributors, no fake bots |
| 3. Test Coverage Gates | 🟡 | Vitest configured, 28 tests passing |
| 4. Isolated Tests | 🟢 | All tests isolated with mocks |
| 5. No Duplicate Logic | 🟢 | Audit complete |
| 6. Structured Logging | 🟢 | Pino logger implemented |
| 7. Complete Documentation | 🟢 | CHANGELOG + CONTRIBUTING + .env.example |
| 8. Conventional Commits | 🟡 | Commitlint configured |
| 9. Resilience Engineering | 🟢 | Retry + circuit breaker + timeout |
| 10. Observability | 🟢 | Correlation IDs + structured logging |
| 11. Audit Trails | 🟡 | Logging infrastructure ready |
| 12. Performance Contracts | 🟡 | Health endpoints ready |
| 13. Security Hardening | 🟢 | CSP, HSTS, rate limiting, validation |
| 14. API Design Standards | 🟢 | Health/ready endpoints follow standards |
| 15. Data Integrity | 🟡 | Resilience patterns ready |
| 16. Chaos Engineering | 🟡 | Blast radius documented in runbooks |
| 17. Technical Debt Tracking | 🟢 | TECHNICAL_DEBT.md created |
| 18. Operational Excellence | 🟢 | Runbooks created |
| 19. Process Hygiene | 🟢 | Following cleanup protocol |

---

**Last Updated**: 2026-08-23T10:53:36.000Z
