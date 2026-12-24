import Link from 'next/link';
import { slug } from '@/src/utils/slug';

const features = [
  {
    title: "In-Depth Tutorials",
    description: "Step-by-step guides building real-world applications using modern frameworks.",
    tag: "ai-and-agents",
    icon: "💻",
    color: "from-blue-500/20 to-blue-500/5",
    border: "border-blue-500/20",
  },
  {
    title: "DSA Mastery",
    description: "Breakdowns of complex data structures and algorithms to ace your technical interviews.",
    tag: "dsa",
    icon: "🧠",
    color: "from-purple-500/20 to-purple-500/5",
    border: "border-purple-500/20",
  },
  {
    title: "Productivity Hacks",
    description: "Workflows, tools, and mental models to maximize your output as a developer.",
    tag: "productivity",
    icon: "🚀",
    color: "from-green-500/20 to-green-500/5",
    border: "border-green-500/20",
  }
];

const KeyFeatures = () => {
  return (
    <section className="w-full max-w-[1200px] mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-dark dark:text-light inline-block relative">
          What You&apos;ll Discover
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-accent rounded-full"></span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, idx) => (
          <Link href={`/categories/${slug(feature.tag)}`} key={idx} className={`group relative p-6 rounded-2xl bg-gradient-to-b ${feature.color} border flex-1 ${feature.border} hover:shadow-premium transition-all duration-300 backdrop-blur-sm overflow-hidden flex flex-col items-start`}>
            
            <div className="text-3xl mb-4 transform group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">
              {feature.icon}
            </div>
            
            <h3 className="text-xl font-bold text-dark dark:text-light mb-2">
              {feature.title}
            </h3>
            
            <p className="text-dark/70 dark:text-light/70 font-in leading-relaxed flex-grow text-sm">
              {feature.description}
            </p>

            <div className="mt-6 font-semibold text-accent dark:text-accentDark group-hover:translate-x-2 transition-transform duration-300 flex items-center gap-2 text-sm">
              Browse Topics 
              <span className="text-lg">→</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default KeyFeatures;
