import { readFile } from 'node:fs/promises';
import path from 'node:path';
import MediaUploadForm from './MediaUploadForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Media Library — BeyondIT Admin', robots: { index: false, follow: false } };

async function getRegistry() {
  try {
    const raw = await readFile(path.join(process.cwd(), 'content/media.json'), 'utf8');
    return JSON.parse(raw);
  } catch {
    return { generatedAt: null, items: [] };
  }
}

function formatBytes(n) {
  if (!n) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function MediaAdminPage() {
  const registry = await getRegistry();
  const items = registry.items || [];
  const totalBytes = items.reduce((sum, item) => sum + (item.bytes || 0), 0);
  const reused = items.filter((item) => (item.usedBy || []).length > 1);

  return (
    <main className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 py-10 text-dark dark:text-light">
      <h1 className="font-mr font-semibold text-3xl mb-2">Media library</h1>
      <p className="text-muted-foreground mb-6">
        {items.length} unique images · {formatBytes(totalBytes)} · {reused.length} reused by more than one post.
        Uploads are recompressed (max 1600px, quality 72, WebP) and deduped by SHA-256.
        Assigning a banner copies the file into that post&apos;s folder — commit the change to publish it.
        This admin runs locally / in dev; on Vercel the filesystem is read-only.
      </p>

      <MediaUploadForm />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {items.map((item) => (
          <article key={item.id} className="border border-border rounded-lg overflow-hidden bg-card">
            <div className="p-4">
              <p className="font-mono text-xs text-muted-foreground break-all">{item.id} · {item.sha256.slice(0, 12)}</p>
              <p className="text-sm mt-1">{item.width}×{item.height} · {item.format} · {formatBytes(item.bytes)}</p>
              <p className="text-sm mt-1 text-muted-foreground">
                Used by {item.usedBy.length} post{item.usedBy.length === 1 ? '' : 's'}
                {item.usedBy.length > 1 ? ` — ${item.usedBy.slice(0, 3).join(', ')}${item.usedBy.length > 3 ? ` +${item.usedBy.length - 3} more` : ''}` : ` — ${item.usedBy[0] || ''}`}
              </p>
              <p className="text-xs font-mono text-muted-foreground mt-2 break-all">{item.file}</p>
            </div>
          </article>
        ))}
      </div>
      {items.length === 0 && (
        <p className="text-muted-foreground mt-8">No images in the registry yet. Run <code>node scripts/generate-media-registry.mjs</code>.</p>
      )}
    </main>
  );
}
