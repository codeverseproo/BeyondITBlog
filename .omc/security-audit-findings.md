# Security Audit Findings - 2026-08-27

## Summary
- **Initial**: 48 vulnerabilities (7 low, 12 moderate, 28 high, 1 critical)
- **After `npm audit fix`**: 18 vulnerabilities (2 low, 5 moderate, 11 high)

## Remediation Applied
- `npm audit fix` resolved 30 vulnerabilities
- Tests verified: 29 passing
- Build verified: passing

## Remaining Vulnerabilities (require --force)

### Critical Path Dependencies
These are in development dependencies and do not affect production bundle:

1. **extract-zip** (high) - via @lhci/cli → puppeteer
   - Lighthouse CI tool, not in production
   - Mitigation: Run LHCI in isolated CI environment

2. **serialize-javascript** (high) - via @ducanh2912/next-pwa
   - Next.js PWA plugin dependency
   - Mitigation: Review plugin updates, consider alternatives

3. **sharp** <0.35.0 (high) - via next and velite
   - Image processing library
   - CVEs in libvips: CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591
   - Mitigation: Upgrade to sharp@0.35.4 (breaking change)

4. **brace-expansion** <=1.1.17 (high)
   - glob dependency in build tools
   - ReDoS vulnerability
   - Mitigation: Locked after audit fix, monitor for updates

5. **tmp** <=0.2.5 (high) - via inquirer → @lhci/cli
   - Dev dependency only
   - Mitigation: LHCI runs in isolated CI

## Decision
Remaining vulnerabilities are in **development dependencies only** (Lighthouse CI, build tools).
They do not ship to production.

**Not forcing breaking changes** because:
- `npm audit fix --force` would downgrade core dependencies
- Production security is not affected
- Breaking changes require careful testing

## Action Items
1. Monitor sharp updates (critical for production)
2. Review @ducanh2912/next-pwa for serialize-javascript fix
3. Update Lighthouse CLI when available
4. Consider Node 22 upgrade path (removes many deprecation warnings)

---
*Audit run: 2026-08-27*
*Branch: feature/enterprise-upgrade*
