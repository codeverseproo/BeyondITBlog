import Link from "next/link";

export const metadata = {
  robots: { index: false, follow: false },
};

// 404 (spec 02 §2.6): H1 "This page does not exist.", one line, three
// links. No joke, no illustration.
export default function NotFound() {
  return (
    <main className="my-24 w-full flex justify-center px-4">
      <div className="flex flex-col items-start max-w-xl w-full">
        <h1 className="font-mr text-3xl sm:text-4xl font-bold text-dark dark:text-light leading-tight">
          This page does not exist.
        </h1>
        <p className="mt-4 text-lg text-dark/70 dark:text-light/70">
          The essay may have moved, or the link may be wrong.
        </p>
        <div className="mt-8 flex flex-col gap-3 w-full sm:flex-row">
          <Link href="/#start-here" className="inline-flex items-center justify-center min-h-12 px-6 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors duration-150">
            Start Here
          </Link>
          <Link href="/categories/all" className="inline-flex items-center justify-center min-h-12 px-6 rounded-md border border-border bg-card font-semibold text-sm text-dark dark:text-light hover:border-accent transition-colors duration-150">
            Articles
          </Link>
          <Link href="/newsletter" className="inline-flex items-center justify-center min-h-12 px-6 rounded-md border border-border bg-card font-semibold text-sm text-dark dark:text-light hover:border-accent transition-colors duration-150">
            Newsletter
          </Link>
        </div>
      </div>
    </main>
  );
}
