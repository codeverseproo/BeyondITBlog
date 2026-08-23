# Contributing to BeyondITBlog

Thank you for your interest in contributing to BeyondITBlog! This document provides guidelines and workflow instructions.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Git Commit Guidelines](#git-commit-guidelines)
- [Branch Naming Convention](#branch-naming-convention)
- [Pull Request Process](#pull-request-process)
- [Testing Standards](#testing-standards)
- [Code Quality Standards](#code-quality-standards)

---

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/0/code_of_conduct/). By participating, you agree to uphold this code.

---

## Getting Started

### Prerequisites

- Node.js 18+ (LTS recommended)
- npm or pnpm
- Git
- Scalingo CLI (for deployment)
- PostgreSQL database (local or Scalingo)

### Initial Setup

```bash
# Clone the repository
git clone https://github.com/your-org/BeyondITBlog.git
cd BeyondITBlog

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your configuration
# - DATABASE_URL (PostgreSQL connection string)
# - PAYLOAD_SECRET (random 32+ character string)
# - Any API keys required

# Start development server
npm run dev
```

### Environment Variables

Required environment variables (see `.env.example`):

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection | `postgresql://user:pass@host:5432/db` |
| `PAYLOAD_SECRET` | Payload CMS secret | Random 32+ char string |
| `NEXT_PUBLIC_SITE_URL` | Production URL | `https://beyondit.blog` |

---

## Development Workflow

### 1. Create a Feature Branch

```bash
# Update main branch
git checkout main
git pull --rebase origin main

# Create feature branch
git checkout -b feature/your-feature-name
```

### 2. Make Changes

- Write clean, documented code
- Follow existing patterns
- Keep commits small and focused
- Test your changes locally

### 3. Test Your Changes

```bash
# Run tests (when test framework is set up)
npm test

# Run linting
npm run lint

# Type check (if TypeScript)
npm run typecheck

# Build test
npm run build
```

### 4. Commit Your Changes

```bash
# Stage changes
git add -A

# Commit with conventional format
git commit -m "feat: add new feature description"

# Push to branch
git push origin feature/your-feature-name
```

---

## Git Commit Guidelines

### Conventional Commit Format

We use [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>: <description>

[optional body]

[optional footer(s)]
```

### Commit Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat: add newsletter subscription` |
| `fix` | Bug fix | `fix: correct ad targeting logic` |
| `docs` | Documentation | `docs: update README with setup instructions` |
| `style` | Code style (formatting) | `style: format imports with prettier` |
| `refactor` | Code refactoring | `refactor: simplify ad refresh logic` |
| `test` | Adding tests | `test: add tests for ad targeting` |
| `chore` | Maintenance tasks | `chore: update dependencies` |
| `perf` | Performance improvement | `perf: optimize image loading` |
| `ci` | CI/CD changes | `ci: add test workflow` |
| `build` | Build system changes | `build: update webpack config` |

### Commit Message Rules

1. **Use imperative mood**: "add" not "added" or "adds"
2. **Lowercase type**: `feat:` not `FEAT:`
3. **No period at end**: `feat: add feature` not `feat: add feature.`
4. **Max 72 characters** for header
5. **Body explains what and why**, not how
6. **One commit = one logical change**

### Examples

**Good:**
```
feat: add progressive ad refresh system

- Implement time-based refresh (60s/60s/90s)
- Track reader engagement tier
- Reduce viewability drops

Refs: #123
```

**Bad:**
```
update stuff
fixed bug
WIP
```

---

## Branch Naming Convention

```
<type>/<ticket>-<short-description>
```

### Examples

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feature/<description>` | `feature/newsletter-popup` |
| Bug Fix | `fix/<description>` | `fix/ad-targeting-race` |
| Refactor | `refactor/<description>` | `refactor/ad-components` |
| Documentation | `docs/<description>` | `docs/api-reference` |
| Chore | `chore/<description>` | `chore/update-deps` |

### Rules

- Use lowercase letters
- Hyphens between words
- Keep it short but descriptive
- No issue numbers in branch name (use in commit message)

---

## Pull Request Process

### Before Creating PR

1. ✅ All tests pass locally
2. ✅ Linting passes (`npm run lint`)
3. ✅ Build succeeds (`npm run build`)
4. ✅ Branch is up to date with main
5. ✅ Commits follow conventional format
6. ✅ No console.log in production code
7. ✅ No TODO comments (create issues instead)

### PR Title Format

Use the same conventional commit format:

```
feat: add newsletter subscription component
fix: resolve ad targeting race condition
```

### PR Description Template

```markdown
## What
Brief description of changes

## Why
Why these changes are needed

## How
Technical approach taken

## Testing
- [ ] Local testing completed
- [ ] Unit tests added/updated
- [ ] Browser testing (if UI changes)

## Screenshots
(If applicable)

## Checklist
- [ ] Conventional commit format used
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes
```

### Review Process

1. Submit PR to `main` branch
2. Automated checks run (CI)
3. At least one approval required
4. Resolve any review comments
5. Squash and merge (preferred)

---

## Testing Standards

### Test Requirements

- **Coverage**: Target ≥80% line coverage, ≥75% branch coverage
- **Isolation**: Tests must pass with no network access
- **Speed**: Unit tests complete in <5 seconds total

### Test File Location

```
src/
├── components/
│   └── Button/
│       ├── Button.jsx
│       └── Button.test.jsx  # Co-located test
└── lib/
    ├── utils.js
    └── utils.test.js        # Adjacent test
```

### Test Naming

```javascript
describe('ComponentName', () => {
  describe('methodName', () => {
    it('should return X when Y', () => {});
    it('should throw for invalid input', () => {});
  });
});
```

---

## Code Quality Standards

### Anti-Patterns (Forbidden)

| Pattern | Reason | Fix |
|---------|--------|-----|
| `console.log` in prod | Exposes data, no structure | Use logger utility |
| Hardcoded secrets | Security vulnerability | Use `process.env` |
| Duplicate logic | Maintenance burden | Extract to shared module |
| Large files (>500 LOC) | Hard to understand | Split into modules |
| Uncommitted dependencies | Build failures | Always package-lock |

### Quality Checklist

Before committing, verify:

- [ ] No `console.log` in production code
- [ ] No hardcoded credentials or secrets
- [ ] No `any` types (if TypeScript)
- [ ] No duplicate code blocks
- [ ] Functions <50 lines
- [ ] Files <500 lines
- [ ] Meaningful variable names
- [ ] Comments for complex logic
- [ ] Error handling for edge cases

### Git Workflow Rules

1. **Never commit to main directly**
2. **Always create feature branch**
3. **Pull --rebase before push**
4. **Keep commits small** (50-100 lines)
5. **One commit = one logical change**
6. **Write meaningful commit messages**

---

## Legitimate Automation Only

This project uses legitimate automation signals:

- ✅ **dependabot[bot]**: Automated dependency updates
- ✅ **github-actions[bot]**: CI/CD workflow commits
- ❌ **NO fake identities**: Never create artificial Git authors

---

## Getting Help

- Open an issue for bugs or feature requests
- Check existing issues before creating new ones
- Use discussions for questions

---

## License

By contributing, you agree that your contributions will be licensed under the same license as this project.

---

**Last Updated**: 2026-08-23T19:25:00.000Z
