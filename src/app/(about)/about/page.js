import AboutCoverSection from "@/src/components/About/AboutCoverSection";
import Skills from "@/src/components/About/Skills";
import Link from "next/link";


export const metadata = {
  title: "About Us",
  description: `Learn about the Beyond IT mission to help you harness tech for a meaningful & productive life. Discover our story and vision for going beyond idle.`,
};

export default function About() {
  return (
    <>
      <AboutCoverSection />
      <Skills />
       <>
      {/* This component is assumed to be the top section of your About page */}
      {/* <AboutCoverSection /> */}

      {/* This component is assumed to render the list of topics we explore */}
      {/* <Skills /> */}
      {/* Note: Ensure the component displaying your topics (like the one from beyond_it_topics immersive) is used here */}

      {/* New section with a call to action relevant to Beyond IT */}
      <div className="w-full flex flex-col items-center mt-8 p-5 xs:p-10 sm:p-12 md:p-16 lg:p-20 text-dark dark:text-light">
        <h2 className="font-semibold text-lg md:text-2xl text-center">
          Ready to Transform Your Relationship with Tech and Work?
        </h2>
        <p className="text-center text-base md:text-lg mt-4 max-w-3xl">
          Join the Beyond IT community and get practical insights on technology, productivity, and purpose delivered straight to your inbox. It&apos;s time to go beyond idle.
        </p>
        {/* Call to Action Button */}
      
         {/* Optional: Add another link to explore blog posts */}
         {/* <Link
          href="/blog" // Link to your blog index page
          className="mt-4 text-accent dark:text-accentDark underline underline-offset-2 hover:opacity-90 transition-opacity"
        >
          Or Explore Our Latest Articles
        </Link> */}
      </div>
    </>
    </>
  );
}
