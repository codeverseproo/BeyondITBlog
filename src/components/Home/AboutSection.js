import Image from 'next/image';
import Link from 'next/link';

const AboutSection = () => {
  return (
    <section className="w-full max-w-[1200px] mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="relative w-full rounded-[2rem] bg-gradient-to-br from-dark/5 to-transparent dark:from-light/5 dark:to-transparent border border-dark/10 dark:border-light/10 p-6 md:p-10 overflow-hidden flex flex-col md:flex-row items-center gap-8 md:gap-12">
        {/* Soft decor */}
        <div className="absolute top-0 right-0 w-[50%] h-[100%] bg-accent/5 dark:bg-accentDark/10 blur-[100px] pointer-events-none"></div>

        <div className="w-full md:w-1/3 flex justify-center z-10">
          <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-light dark:border-dark shadow-premium">
            {/* Fallback pattern in case profile-img doesn't exist, we use a decorative gradient if image fails, but Next image requires valid src if used so we use static path assuming it exists. We can use a generic object to cover. */}
            <Image src="/mylinkedin-2.jpg" alt="Author" fill className="object-cover hover:scale-110 transition-transform duration-500" sizes="(max-width: 768px) 192px, 256px" />
          </div>
        </div>

        <div className="w-full md:w-2/3 flex flex-col z-10 text-center md:text-left">
          <h2 className="text-3xl md:text-4xl font-bold text-dark dark:text-light mb-4 text-balance font-mr">
            Hi, I&apos;m Hiteshsingh.
          </h2>
          <p className="text-lg md:text-xl text-dark/70 dark:text-light/70 mb-8 leading-relaxed font-in max-w-2xl text-balance">
            I built BeyondIT to cut through the noise. It&apos;s not a news aggregator and it&apos;s not a list of tutorials. It&apos;s the signal layer for engineers who want to understand how complex systems and AI actually work under the hood.
          </p>
          <div>
            <Link href="/about" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-dark text-light dark:bg-light dark:text-dark font-medium hover:scale-105 transition-transform duration-300 shadow-md">
              Read My Full Story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutSection;
