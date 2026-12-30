"use client";

export default function Error({ error, reset }) {
  return (
    <main className="w-full min-h-[60vh] flex flex-col items-center justify-center px-4 text-center text-dark dark:text-light">
      <p className="font-mr text-2xl font-bold tracking-tight">BeyondIT</p>
      <h1 className="mt-4 text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        This page could not be loaded. Please try again — if it keeps failing,
        let us know via the contact page.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-lg bg-dark px-4 py-2 text-sm font-semibold text-light dark:bg-light dark:text-dark"
      >
        Try again
      </button>
    </main>
  );
}
