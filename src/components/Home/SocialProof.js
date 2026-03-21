import React from 'react';

const SocialProof = () => {
  return (
    <section className="w-full py-10 border-y border-dark/5 dark:border-light/5 bg-dark/5 dark:bg-light/5 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 flex flex-col items-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-dark/50 dark:text-light/50 mb-6">Technologies We Cover</p>
        
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-70 grayscale hover:grayscale-0 transition-all duration-500">
          <span className="text-xl md:text-2xl font-bold font-mr text-dark dark:text-light tracking-tighter">Next.js</span>
          <span className="text-xl md:text-2xl font-bold font-mr text-[#61DAFB]">React</span>
          <span className="text-xl md:text-2xl font-bold font-mr text-[#3178C6]">TypeScript</span>
          <span className="text-xl md:text-2xl font-bold font-mr text-[#38B2AC]">TailwindCSS</span>
          <span className="text-xl md:text-2xl font-bold font-mr text-[#339933]">Node.js</span>
        </div>
      </div>
    </section>
  );
};
export default SocialProof;
