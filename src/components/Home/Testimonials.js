"use client";
import React from "react";

const testimonials = [
  {
    quote: "The only newsletter I read start to finish. Every post has at least one insight I implement the same day.",
    author: "Engineer",
    role: "",
  },
  {
    quote: "Finally, technical writing that respects the reader's intelligence. No fluff, no hype cycles — just signal.",
    author: "Reader",
    role: "",
  },
  {
    quote: "The MCP deep-dive saved us two weeks of research. This is what engineering blogs should be.",
    author: "Developer",
    role: "",
  },
];

const Testimonials = () => {
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-8">
        <p className="text-xs font-semibold tracking-widest uppercase text-primary dark:text-accentDark mb-2">
          What Readers Say
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-dark dark:text-light tracking-tight font-mr">
          Trusted by serious builders
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {testimonials.map((t, i) => (
          <div
            key={i}
            className="relative p-6 rounded-2xl bg-light dark:bg-dark border border-dark/10 dark:border-light/10 shadow-sm hover:shadow-md transition-shadow"
          >
            <svg
              className="w-8 h-8 text-primary/20 dark:text-accentDark/20 mb-3"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
            <p className="text-dark/80 dark:text-light/80 text-sm leading-relaxed mb-4 font-in">
              {t.quote}
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-light text-xs font-bold">
                {t.author.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-dark dark:text-light">{t.author}</p>
                <p className="text-xs text-dark/50 dark:text-light/50">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
