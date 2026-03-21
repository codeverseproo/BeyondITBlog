"use client";
import React from 'react';

const LeadMagnet = () => {
  return (
    <section className="w-full max-w-[1200px] mx-auto py-16 px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-[2.5rem] bg-dark text-light dark:bg-light dark:text-dark px-6 py-16 md:py-20 md:px-16 overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-premium group">
        
        {/* Decorative background shapes */}
        <div className="absolute top-0 right-[-10%] w-64 h-64 bg-accent/30 rounded-full blur-[80px] group-hover:bg-accent/40 transition-colors duration-500"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-accentDark/30 rounded-full blur-[80px] group-hover:bg-accentDark/40 transition-colors duration-500"></div>

        <div className="w-full md:w-1/2 z-10 mb-10 md:mb-0 text-center md:text-left">
          <h2 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight mb-4 text-balance">
            Level Up Your Dev Journey.
          </h2>
          <p className="text-lg md:text-xl opacity-80 font-in max-w-md mx-auto md:mx-0 text-balance">
            Join developers receiving weekly deep-dives, actionable tips, and exclusive content directly to their inbox.
          </p>
        </div>

        <div className="w-full md:w-5/12 z-10">
          <form className="flex flex-col gap-4 bg-light/10 dark:bg-dark/10 p-6 rounded-2xl backdrop-blur-md border border-light/20 dark:border-dark/20" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full px-5 py-4 rounded-xl bg-light dark:bg-dark text-dark dark:text-light placeholder:text-dark/40 dark:placeholder:text-light/40 border-none focus:ring-2 focus:ring-accent outline-none font-in"
              required
            />
            <button 
              type="submit" 
              className="w-full px-5 py-4 rounded-xl bg-primary text-light font-bold text-lg hover:bg-primaryDark transition-colors duration-300 shadow-md font-mr"
            >
              Get Free Access
            </button>
            <p className="text-xs text-center opacity-70 mt-2 font-in">
              No spam. Unsubscribe anytime.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LeadMagnet;
