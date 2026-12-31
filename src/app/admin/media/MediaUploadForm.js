'use client';
import { useState } from 'react';

export default function MediaUploadForm() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.file.files[0];
    if (!file) return;
    setBusy(true);
    setStatus('Uploading…');
    try {
      const data = new FormData();
      data.append('file', file);
      data.append('alt', form.alt.value || '');
      const res = await fetch('/api/admin/media', { method: 'POST', body: data });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        setStatus(json.error || `Upload failed (${res.status}).`);
      } else {
        setStatus(json.duplicate
          ? `Already in the library (SHA-256 match): ${json.item.id} — used by ${json.item.usedBy.length} post(s).`
          : `Uploaded: ${json.item.id} (${json.item.width}×${json.item.height}, ${json.item.format}). Saved to ${json.item.file}.`);
        form.reset();
      }
    } catch {
      setStatus('Upload failed — network error.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="border border-border rounded-lg p-4 bg-card flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex-1 text-sm font-medium">
        Upload an image
        <input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/avif" required className="block w-full mt-1 text-sm" />
      </label>
      <label className="flex-1 text-sm font-medium">
        Alt text
        <input name="alt" type="text" placeholder="Describe the image" className="block w-full mt-1 px-3 py-2 text-sm border border-border rounded bg-light dark:bg-dark" />
      </label>
      <button type="submit" disabled={busy} className="px-5 py-2 bg-accent text-on-accent font-semibold rounded disabled:opacity-50">
        {busy ? 'Uploading…' : 'Upload'}
      </button>
      {status ? <p className="text-sm text-muted-foreground sm:w-full" role="status">{status}</p> : null}
    </form>
  );
}
