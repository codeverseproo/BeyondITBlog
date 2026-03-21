"use client";
import React from 'react';

const NewsletterEmbed = () => {
  return (
    <form className="w-full flex sm:flex-row flex-col gap-2 relative z-10" onSubmit={(e) => e.preventDefault()}>
      <input 
        type="email" 
        placeholder="Enter your email" 
        className="flex-grow px-4 py-3 rounded-lg bg-light dark:bg-dark text-dark dark:text-light border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-primary font-in text-sm"
        required
      />
      <button 
        type="submit" 
        className="px-6 py-3 rounded-lg bg-primary text-light font-semibold text-sm hover:bg-primaryDark transition-colors shadow-sm font-mr whitespace-nowrap"
      >
        Subscribe
      </button>
    </form>
  );
};

export default NewsletterEmbed;
