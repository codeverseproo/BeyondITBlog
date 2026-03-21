import Link from 'next/link';

const ModernHero = () => {
  return (
    <section className="relative w-full min-h-[70vh] flex flex-col items-center justify-center pt-24 pb-16 px-4 overflow-hidden">
      {/* Background gradients for premium feel */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 dark:bg-accentDark/20 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen animate-fadeIn transition-all duration-1000"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accentDark/10 dark:bg-accent/10 rounded-full blur-[100px] mix-blend-multiply dark:mix-blend-screen animate-fadeIn transition-all duration-1000 delay-300"></div>

      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center animate-slideInUp">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark/5 dark:bg-light/10 border border-dark/10 dark:border-light/10 text-sm font-medium mb-6 font-in backdrop-blur-md">
          <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse"></span>
          Signal for Builders.
        </div>
        
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-dark dark:text-light mb-6 font-mr">
          From Code to <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Systems Thinking</span>
        </h1>
        
        <p className="max-w-2xl text-lg sm:text-xl text-dark/70 dark:text-light/70 mb-10 leading-relaxed font-in">
          Cut through noise and learn how systems actually work — not just how to copy-paste them. Built for developers who hate fluff.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="#latest-content" className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-primary text-light font-semibold text-lg hover:scale-105 hover:shadow-premium transition-all duration-300">
            Explore Content
          </Link>
          <Link href="/about" className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-dark/5 dark:bg-light/10 text-dark dark:text-light font-semibold text-lg hover:bg-dark/10 dark:hover:bg-light/20 backdrop-blur-md transition-all duration-300">
            About BeyondIT
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ModernHero;
