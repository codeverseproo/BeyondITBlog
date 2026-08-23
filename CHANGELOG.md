# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Engineering standards workflow with plugin integration (8 plugins enabled)
- Dependabot configuration for automated dependency updates
- Commitlint configuration for conventional commit enforcement
- GitHub Actions workflow for quality checks

### Fixed
- Remove console.log statements from FirstPartyData.jsx (data exposure security fix)

### Security
- Address npm audit vulnerabilities (partial fix)
- Remove sensitive ad targeting data from browser console logging

## [1.0.0] - 2026-08-23

### Added
- Initial production release of BeyondITBlog
- Payload CMS integration with PostgreSQL on Scalingo
- First-party ad management system with scroll-depth targeting
- Progressive time-based ad refresh (60s/60s/90s intervals)
- Newsletter subscription with AI-generated content
- Blog post rendering with MDX support
- Responsive design with Tailwind CSS
- Google Publisher Tags (GPT) integration
- Partytown for off-main-thread analytics
- IAB category targeting for advertisements
- Reader engagement tier system

### Performance
- Massive optimization: 71% image reduction
- Server components for improved rendering
- Selective component loading
- Optimized bundle size

### Technical Improvements
- Next.js App Router architecture
- Scalingo deployment configuration
- Environment-based configuration management
- Error boundaries and graceful degradation

## [0.9.0] - 2026-08-15

### Added
- Ad stack implementation with GPT
- Newsletter popup with subscription flow
- Blog layout components
- Category and tag pages
- Search functionality
- Breadcrumb navigation

### Fixed
- GPT initialization race conditions
- TCF consent integration issues
- Hydration errors in sidebar components
- 404 errors for missing routes

## [0.8.0] - 2026-08-10

### Added
- Initial blog post rendering
- Content management integration
- Image optimization pipeline
- Basic SEO implementation

---

## Version History Summary

| Version | Date | Highlights |
|---------|------|------------|
| 1.0.0 | 2026-08-23 | Production release with Payload CMS |
| 0.9.0 | 2026-08-15 | Ad stack and newsletter features |
| 0.8.0 | 2026-08-10 | Initial blog rendering |

---

## Release Notes Format

Each release includes:
- **Added**: New features
- **Changed**: Changes to existing features
- **Deprecated**: Features to be removed
- **Removed**: Features removed in this version
- **Fixed**: Bug fixes
- **Security**: Security improvements

---

**Last Updated**: 2026-08-23T19:20:00.000Z
