export default function Loading() {
  return (
    <main className="w-full min-h-[60vh] flex flex-col items-center justify-center px-4 text-dark dark:text-light">
      <p className="font-mr text-2xl font-bold tracking-tight">BeyondIT</p>
      <p className="mt-3 text-sm text-muted-foreground" role="status" aria-live="polite">
        Loading…
      </p>
    </main>
  );
}
