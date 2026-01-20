"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { DribbbleIcon, GithubIcon, LinkedinIcon, TwitterIcon } from "../Icons";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from "@vercel/analytics/next"

const Footer = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const onSubmit = (data) => console.log(data);
  console.log(errors);

  useEffect(() => {
    // Load Google Analytics script
    const script = document.createElement("script");
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-9BPTLL3W8K";
    script.async = true;
    document.head.appendChild(script);

    // Inline script for gtag
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    gtag('js', new Date());
    gtag('config', 'G-9BPTLL3W8K');
  }, []);

  return (
    <footer className="mt-16 rounded-2xl bg-dark dark:bg-accentDark/90 m-2 sm:m-10 flex flex-col items-center text-light dark:text-dark">


      <h3 className="mt-16 font-medium dark:font-bold text-center capitalize text-2xl sm:text-3xl lg:text-4xl px-4">
        Stop Scrolling, Start Achieving: Get Actionable Tech & Productivity Insights.
      </h3>

      {/* Paragraph with the brand message */}
      <p className="mt-5 px-4 text-center w-full sm:w-3/5 font-light dark:font-medium text-sm sm:text-base">
        Join the inner circle receiving proven tactics for mastering technology, amplifying productivity, and finding deep focus. Delivered straight to your inbox – no fluff, just results.
      </p>

      {/* Call to Action Button linking to the subscribe page */}
      {/*<Link
        href="https://newsletter.beyondit.blog/subscribe" // Link to your newsletter subscribe page
        className="mt-6 px-6 py-3 bg-accent dark:bg-dark text-light dark:text-light font-bold rounded-md hover:opacity-90 transition-opacity text-center inline-block" // Use inline-block to allow text-center styling
        target="_blank" // Added to open in a new tab
        rel="noopener noreferrer" // Recommended for security when using target="_blank"
      >
        Subscribe to Beyond IT Newsletter
      </Link>*/}
      <div className="mt-8 w-5/5   px-4">
        <iframe
          src="https://embeds.beehiiv.com/a4614dfe-c09f-47c9-89d0-8d3304086cb3?slim=true"
          data-test-id="beehiiv-embed"
          width="100%"
          height="52"
          frameBorder="0"
          scrolling="no"
          style={{
            borderRadius: "4px",

            margin: "0",
            backgroundColor: "transparent"
          }}
        ></iframe>

      </div>
      <div className="flex items-center mt-8">
        <a
          href={siteMetadata.linkedin}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Reach out to me via LinkedIn"
          target="_blank"
          rel="noopener noreferrer"
        >
          <LinkedinIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
        <a
          href={siteMetadata.twitter}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Reach out to me via Twitter"
          target="_blank"
          rel="noopener noreferrer"
        >
          <TwitterIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
        <a
          href={siteMetadata.github}
          className="inline-block w-6 h-6 mr-4 fill-light"
          aria-label="Check my profile on Github"
          target="_blank"
          rel="noopener noreferrer"
        >
          <GithubIcon className="fill-light dark:fill-dark  hover:scale-125 transition-all ease duration-200" />
        </a>
        <a
          href={siteMetadata.dribbble}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Check my profile on Dribbble"
          target="_blank"
          rel="noopener noreferrer"
        >
          <DribbbleIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-m font-bold  sm:text-base font-light dark:font-semibold" id="footer-useful-links">
        <Link href="/about" className="text-white dark:text-black hover:underline">
          About
        </Link>
        <Link href="/contactus" className="text-white dark:text-black hover:underline">
          Contact
        </Link>
        <Link href="/terms" className="text-white dark:text-black hover:underline">
          Terms & Conditions
        </Link>
        <Link href="/privacy-policy" className="text-white dark:text-black hover:underline">
          Privacy Policy
        </Link>
        <Link href="/disclaimer" className="text-white dark:text-black hover:underline">
          Disclaimer
        </Link>
      </div>




      <div className="w-full  mt-16 md:mt-24 relative font-medium border-t border-solid border-light py-6 px-8 flex  flex-col md:flex-row items-center justify-between">
        <span className="text-center">
          &copy;2025 BeyondIT. All rights reserved.
        </span>

        <div className="text-center">
          Made with &hearts; by{" "}
          <a href="https://beyondit.blog" className="underline" target="_blank">
            BeyondIT
          </a>
        </div>
      </div>

      <SpeedInsights />
      <Analytics />
    </footer>
  );
};

export default Footer;
