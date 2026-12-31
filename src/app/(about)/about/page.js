import AboutCoverSection from "@/src/components/About/AboutCoverSection";
import Skills from "@/src/components/About/Skills";
import AuthorBox from "@/src/components/Blog/AuthorBox";
import Link from "next/link";
import { getAuthor } from "@/src/lib/author";

// About page author facts come from the central author source
// (src/lib/author.js), never from per-article frontmatter.
const author = getAuthor();

export const metadata = {
  title: "About Us",
  description: `BeyondIT is written by ${author.name} for senior engineers who ship production code — essays on AI agents, systems architecture, and web performance.`,
  alternates: {
    canonical: "/about",
  },
};

export default function About() {
  return (
    <>
      <AboutCoverSection />
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <AuthorBox variant="full" />
      </div>
      <Skills />
       <>
      {/* This component is assumed to be the top section of your About page */}
      {/* <AboutCoverSection /> */}

      {/* This component is assumed to render the list of topics we explore */}
      {/* <Skills /> */}
      {/* Note: Ensure the component displaying your topics (like the one from beyond_it_topics immersive) is used here */}

      {/* New section with a call to action relevant to Beyond IT */}
      <div className="w-full flex flex-col items-center mt-8 p-5 xs:p-10 sm:p-12 md:p-16 lg:p-20 text-dark dark:text-light">
        <h2 className="font-mr font-semibold text-2xl md:text-3xl leading-tight tracking-tight text-center">
          Ready to read essays that respect your time?
        </h2>
        <p className="text-center text-base md:text-lg mt-4 max-w-3xl text-dark/70 dark:text-light/70 leading-relaxed">
          Join the BeyondIT community and get one signature essay every Sunday — practical insights on AI agents, systems architecture, and web performance, delivered straight to your inbox.
        </p>
        {/* Call to Action Button */}
        <Link
          href="/newsletter"
          className="mt-8 inline-flex items-center justify-center min-h-12 px-6 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors duration-150"
        >
          Get The Signal — Sundays
        </Link>
      
         {/* Optional: Add another link to explore blog posts */}
         {/* <Link
          href="/blog" // Link to your blog index page
          className="mt-4 text-accent dark:text-accent underline underline-offset-2 hover:opacity-90 transition-opacity"
        >
          Or Explore Our Latest Articles
        </Link> */}
      </div>
    </>
    </>
  );
}
