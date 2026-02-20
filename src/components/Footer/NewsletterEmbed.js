"use client";

import useInteraction from "../Hooks/useInteraction";

const NewsletterEmbed = () => {
    const interaction = useInteraction();

    if (!interaction) {
        return (
            <div className="w-full h-[52px] bg-dark/5 dark:bg-light/5 rounded flex items-center justify-center animate-pulse">
                <span className="text-sm font-medium opacity-50">Loading newsletter...</span>
            </div>
        );
    }

    return (
        <iframe
            src="https://embeds.beehiiv.com/a4614dfe-c09f-47c9-89d0-8d3304086cb3?slim=true"
            data-test-id="beehiiv-embed"
            width="100%"
            height="52"
            frameBorder="0"
            scrolling="no"
            loading="lazy"
            style={{
                borderRadius: "4px",
                margin: "0",
                backgroundColor: "transparent",
            }}
        ></iframe>
    );
};

export default NewsletterEmbed;
