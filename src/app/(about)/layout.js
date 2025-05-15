import InsightRoll from "@/src/components/About/InsightRoll";


const insights = [
     "100+ Articles Published", // Number of blog posts/newsletter deep dives
  "700+ Subscribers", // Growing subscriber count
  "50+ Topics Explored", // Number of distinct topics covered (Tech, Prod, Purpose, Dev)
  "Empowering Productive Habits", // Focus on the impact of the content
  "Fostering Intentional Tech Use", // Highlighting a core principle
  "Building a Purpose-Driven Community", // Emphasizing the community aspect
  "Actionable Strategies Shared Weekly", // Consistency and value proposition
  ];

export default function AboutLayout({ children }) {
  return (
    <main className="w-full flex flex-col items-center justify-between">
      <InsightRoll insights={insights} />
      {children}
    </main>
  );
}
