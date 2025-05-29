import React from 'react';

const SubscriptionComponent = () => {
  return (
    <section className="w-full mt-16 sm:mt-24 md:mt-32 px-5 sm:px-10 md:px-24 sxl:px-32 flex flex-col items-center justify-center">
      {/* Optional: Add a subtle background or keep it clean */}
      <div className="w-full max-w-4xl p-8 sm:p-10 md:p-12 border-2 border-solid border-dark dark:border-light rounded-2xl shadow-lg dark:shadow-light/20 bg-light dark:bg-dark/90 backdrop-blur-sm">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-dark dark:text-light mb-4 sm:mb-6">
          Stop Scrolling, Start Achieving: Get Actionable Tech & Productivity Insights.
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-center text-dark/80 dark:text-light/80 mb-6 sm:mb-8">
          Join the inner circle receiving proven tactics for mastering technology, amplifying productivity, and finding deep focus. Delivered straight to your inbox – no fluff, just results.
        </p>
        
        {/* Beehiiv Embed */}
        <div className="w-full max-w-md mx-auto">
          <iframe
            src="https://embeds.beehiiv.com/a4614dfe-c09f-47c9-89d0-8d3304086cb3?slim=true"
            data-test-id="beehiiv-embed"
            width="100%"
            height="52"
            frameBorder="0" // Note: JSX uses frameBorder (camelCase)
            scrolling="no"
            style={{
              borderRadius: "4px",
              margin: "0",
              backgroundColor: "transparent"
            }}
          ></iframe>
        </div>

      </div>
    </section>
  );
};

export default SubscriptionComponent;


