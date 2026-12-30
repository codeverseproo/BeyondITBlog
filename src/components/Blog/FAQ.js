import React from 'react';

// FAQ — every answer visible in the HTML and on the page (spec 02
// §A5: no accordion — an accordion hides the answer from a scanning
// reader and from a crawler that does not click). Previously this was
// a framer-motion accordion, which also shipped the animation library
// to every article page. Server component now; FAQPage schema kept.
const FAQ = ({ questions }) => {
    if (!questions || questions.length === 0) return null;

    const schemaData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": questions.map((q) => ({
            "@type": "Question",
            "name": q.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": q.answer
            }
        }))
    };

    return (
        <section className="my-16 w-full" aria-label="Questions">
            <h2 className="font-mr font-semibold text-[clamp(24px,3vw,32px)] leading-tight tracking-tight text-dark dark:text-light mb-8">
                Questions
            </h2>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
            />
            <div>
                {questions.map((item, index) => (
                    <div key={index} className="py-6 border-t border-border last:border-b">
                        <h3 className="font-mr font-semibold text-xl leading-snug text-dark dark:text-light">
                            {item.question}
                        </h3>
                        <p className="mt-2 text-base leading-relaxed text-dark/70 dark:text-light/70 max-w-2xl">
                            {item.answer}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FAQ;
