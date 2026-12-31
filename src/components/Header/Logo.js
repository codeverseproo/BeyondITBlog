import Link from "next/link"

// Text-only wordmark (Phase 10 Ink & Signal): single-colour ink, no
// accent second colour — the casting rule reserves the accent for
// links, the subscribe button, active states and the framework
// highlight, and the old two-colour wordmark was part of the fight
// the redesign kills. No logo mark, no author photo: the author's
// photo belongs in the author box, not in the masthead.
// NOTE: there is no logo *image* in the repo — public/logo1.png is the
// cartoon avatar, not a brand mark — so the wordmark IS the logo, and
// every newsletter surface reuses this one component instead of
// rendering no logo at all (the Phase 8 bug). `tone="light"` renders
// paper-white for use on the ink newsletter panel.
const Logo = ({ tone = "dark" }) => {
  const color = tone === "light" ? "text-white" : "text-dark dark:text-light";
  return (
    <Link href="/" className={`flex items-center ${color}`} aria-label="BeyondIT — home">
      <span className="font-mr font-bold text-xl md:text-2xl tracking-tight">
        BeyondIT
      </span>
    </Link>
  );
};

export default Logo
