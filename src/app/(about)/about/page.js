import AboutCoverSection from "@/src/components/About/AboutCoverSection";
import Skills from "@/src/components/About/Skills";
import Link from "next/link";

export const metadata = {
  title: "About Us",
  description:
    "Learn about the Beyond IT mission to help you harness tech for a meaningful & productive life. Discover our story and vision for going beyond idle.",
  alternates: {
    canonical: "/about",
  },
};

export default function About() {
  return (
    <main id="main-content">
      <AboutCoverSection />
      <Skills />

      <section className="w-full flex flex-col items-center mt-8 p-5 xs:p-10 sm:p-12 md:p-16 lg:p-20 text-dark dark:text-light">
        <h2 className="font-semibold text-lg md:text-2xl text-center">
          Ready to Transform Your Relationship with Tech and Work?
        </h2>
        <p className="text-center text-base md:text-lg mt-4 max-w-3xl">
          Join the Beyond IT community and get practical insights on technology, productivity, and purpose delivered straight to your inbox. It&apos;s time to go beyond idle.
        </p>
        <Link
          href="/categories/all"
          className="mt-6 px-6 py-3 rounded-full bg-primary text-light font-semibold text-sm hover:bg-primaryDark transition-colors"
        >
          Explore All Articles
        </Link>
      </section>
    </main>
  );
}
