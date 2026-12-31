import Link from "next/link"

// Text-only wordmark (spec 02 §2.6): no logo mark, no author photo.
// The author's photo belongs in the author box, not in the masthead.
// NOTE: there is no logo *image* in the repo — public/logo1.png is the
// cartoon avatar, not a brand mark — so the wordmark IS the logo, and
// every newsletter surface reuses this one component instead of
// rendering no logo at all (the Phase 8 bug). `tone="light"` renders
// white for use on the cobalt newsletter panel.
const Logo = ({ tone = "dark" }) => {
  const color = tone === "light" ? "text-white" : "text-dark dark:text-light";
  return (
    <Link href="/" className={`flex items-center ${color}`} aria-label="BeyondIT — home">
      <span className="font-mr font-bold text-xl md:text-2xl tracking-tight">
        Beyond<span className={tone === "light" ? "text-volt" : "text-cobalt-text"}>IT</span>
      </span>
    </Link>
  );
};

export default Logo
