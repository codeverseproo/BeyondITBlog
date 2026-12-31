/**
 * GET /api/author — serves the single author profile from src/lib/author.js.
 * The article author section is rendered from this source (via getAuthor()),
 * never from per-article frontmatter `author` (110 posts carry the domain
 * string "beyondit.blog" there). Public profile data only — everything
 * returned is already published on the About page and in JSON-LD.
 */
import { NextResponse } from 'next/server';
import { getAuthor } from '@/src/lib/author';

export async function GET() {
  return NextResponse.json(getAuthor(), {
    headers: { 'Cache-Control': 'public, max-age=3600' },
  });
}
