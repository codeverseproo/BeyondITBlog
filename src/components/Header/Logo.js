import Link from "next/link"

// Text-only wordmark (spec 02 §2.6): no logo mark, no author photo.
// The author's photo belongs in the author box, not in the masthead.
const Logo = () => {
  return (
    <Link href="/" className="flex items-center text-dark dark:text-light" aria-label="BeyondIT — home">
      <span className="font-mr font-bold text-xl md:text-2xl tracking-tight">
        Beyond<span className="text-cobalt-text">IT</span>
      </span>
    </Link>
  )
}

export default Logo
