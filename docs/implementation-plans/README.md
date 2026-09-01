# CMS Rebuild Implementation Plan

**Project:** BeyondITBlog CMS Migration  
**Started:** 2026-09-01  
**Target:** Production in 9-10 weeks  
**Status:** ✅ Documentation Complete

---

## Document Index

| Document | Purpose | Steps | Status |
|----------|---------|-------|--------|
| [Phase 0: Prerequisites](./phase-0-prerequisites.md) | Environment setup, accounts, tools | 5 | ✅ Complete |
| [Phase 1: Payload Foundation](./phase-1-payload-foundation.md) | CMS setup, collections, database | 9 | ✅ Complete |
| [Phase 2: Content Migration](./phase-2-content-migration.md) | MDX migration, assets, URLs | 10 | ✅ Complete |
| [Phase 3: Revenue Integration](./phase-3-revenue-integration.md) | Ads, newsletter, sponsors | 4 | ✅ Complete |
| [Phase 4: Performance & SEO](./phase-4-performance-seo.md) | Core Web Vitals, schemas | 6 | ✅ Complete |
| [Phase 5: Testing & Production](./phase-5-testing-production.md) | Tests, deployment, monitoring | 7 | ✅ Complete |
| [Scripts Registry](./scripts-registry.md) | All automation scripts | - | ✅ Complete |
| [Troubleshooting Guide](./troubleshooting.md) | Common issues and fixes | - | ✅ Complete |

**Total Steps:** 41 micro-steps across 6 phases

---

## How to Use This Plan

1. **Start with Phase 0** - Complete all prerequisite steps before proceeding
2. **Each step is self-contained** - Copy the prompt into Claude and execute
3. **Run verification scripts** - Each step has a verification script to confirm success
4. **Commit at checkpoints** - Each step ends with a git commit
5. **Pass phase checkpoints** - Run `phase-N-checkpoint.sh` before moving to next phase

**Prompt Format:**
Each step contains a detailed prompt that can be copied directly to Claude:
```
Step X.Y: [Title]

[Prompt for Claude]
```
Contains: prerequisites, execution steps, verification commands, success criteria, commit procedures.

---

## Quick Start

1. Start with [Phase 0: Prerequisites](./phase-0-prerequisites.md)
2. Complete each phase before proceeding
3. Run verification scripts at each checkpoint
4. Commit after each successful step

---

## Progress Tracking

### Phase 0: Prerequisites & Environment (1 day)
- [ ] 0.1 Node.js & Package Manager Verification
- [ ] 0.2 Supabase Account & Project Setup
- [ ] 0.3 Vercel Account & Project Setup
- [ ] 0.4 Create Feature Branch & Project Structure
- [ ] 0.5 Install Payload CMS Dependencies

### Phase 1: Payload CMS Foundation (1-2 weeks)
- [ ] 1.1 Payload Configuration & Database Connection
- [ ] 1.2 Blogs Collection
- [ ] 1.3 Tags Collection
- [ ] 1.4 Categories Collection
- [ ] 1.5 Media Collection
- [ ] 1.6 Pages Collection
- [ ] 1.7 Sponsors Collection
- [ ] 1.8 Lexical Editor Configuration
- [ ] 1.9 Initialize Payload & Test Collections

### Phase 2: Content Migration (2-3 weeks)
- [ ] 2.1 Content Analysis & Inventory
- [ ] 2.2 Migration Script Core
- [ ] 2.3 Content Converter - Markdown to Lexical
- [ ] 2.4 Code Block Handler
- [ ] 2.5 Callout Handler
- [ ] 2.6 Image Handler
- [ ] 2.7 Tag & Category Migration
- [ ] 2.8 Final Migration Run
- [ ] 2.9 URL Verification & Redirects
- [ ] 2.10 Content Review & Manual Fixes

### Phase 3: Revenue Integration (1 week)
- [ ] 3.1 Google Publisher Tags Integration
- [ ] 3.2 Beehiiv Newsletter Integration
- [ ] 3.3 Sponsor System Implementation
- [ ] 3.4 Revenue Integration Testing

### Phase 4: Performance & SEO (1 week)
- [ ] 4.1 Core Web Vitals Optimization
- [ ] 4.2 JSON-LD Structured Data
- [ ] 4.3 Technical SEO Implementation
- [ ] 4.4 llms.txt for AI Discovery
- [ ] 4.5 Schema Testing & Validation
- [ ] 4.6 Performance Testing

### Phase 5: Testing & Production (1 week)
- [ ] 5.1 Unit Test Setup
- [ ] 5.2 Integration Tests
- [ ] 5.3 E2E Tests with Playwright
- [ ] 5.4 Performance Testing
- [ ] 5.5 Staging Deployment
- [ ] 5.6 Production Deployment
- [ ] 5.7 Monitoring Setup

---

## Key Decisions Log

| Decision | Choice | Rationale | Date |
|----------|--------|-----------|------|
| CMS Platform | Payload CMS | TypeScript-native, self-hosted, MDX-friendly | 2026-09-01 |
| Database | Supabase PostgreSQL | Free tier, built-in auth, storage, RLS | 2026-09-01 |
| Deployment | Vercel | Existing setup, ISR support | 2026-09-01 |
| Editor | Lexical | Modern, extensible, Payload default | 2026-09-01 |

---

## Risk Register

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Content migration data loss | High | Low | Keep MDX files untouched, backups |
| URL structure changes | High | Medium | Verification script, redirects |
| Performance regression | Medium | Low | Lighthouse CI, benchmarks |
| Search ranking drop | High | Low | Preserve URLs, schemas, sitemaps |

---

## Rollback Plan

```bash
# Immediate code rollback
git checkout master
vercel --prod

# Database rollback via Supabase
# Dashboard > Database > Backups > Restore
```

---

## Success Criteria

**Must Have:**
- All 164 blogs migrated
- All URLs preserved (0 404s)
- Core Web Vitals green
- Ads rendering correctly
- Newsletter signup working

**Should Have:**
- Admin UI < 2s load
- Blog creation < 5 min
- 80%+ test coverage
- All JSON-LD valid

**Nice to Have:**
- Search functionality
- Related posts
- Reading time display
- Author bio boxes

---

**Last Updated:** 2026-09-01
**Next Review:** Daily during implementation
