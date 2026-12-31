// Phase 7: the author section must come from ONE central source
// (src/lib/author.js / GET /api/author), never from per-article
// frontmatter `author` — 110 posts carry the domain string
// "beyondit.blog" there, and that must never render as the author.
import { describe, it, expect } from 'vitest';
import { getAuthor, author } from '../../src/lib/author';

describe('author source', () => {
  it('returns the single author profile', () => {
    const a = getAuthor();
    expect(a.name).toBe('HiteshSingh Solanki');
    expect(a.role).toBe('Software Engineer & Content Creator');
    expect(a.avatar).toBe('/profile-img.png');
    expect(a.url).toBe('/about');
    expect(a.socials.linkedin).toContain('linkedin.com');
    expect(a.socials.github).toContain('github.com');
  });

  it('never returns the domain string as the author name', () => {
    expect(getAuthor().name).not.toBe('beyondit.blog');
    expect(author.name).not.toContain('beyondit.blog');
  });

  it('returns a copy, so callers cannot mutate the shared profile', () => {
    const a = getAuthor();
    a.name = 'Someone Else';
    expect(getAuthor().name).toBe('HiteshSingh Solanki');
  });
});
