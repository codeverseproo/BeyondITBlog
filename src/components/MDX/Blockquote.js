import React from 'react';

// Callout (spec 02 §2.6): left border 4px, label in capitals on its own
// line, tinted background. The word is the icon — no emoji.
const Blockquote = ({ children }) => {
    let textContent = '';
    React.Children.forEach(children, (child) => {
        if (typeof child === 'string') {
            textContent += child;
        } else if (child.props && child.props.children) {
            if (Array.isArray(child.props.children)) {
                child.props.children.forEach(c => {
                    if (typeof c === 'string') textContent += c;
                    else if (c.props && c.props.children) textContent += c.props.children;
                });
            } else if (typeof child.props.children === 'string') {
                textContent += child.props.children;
            }
        }
    });

    const isWarning = textContent.includes('TL;DR') || textContent.includes('Warning');
    const isError = textContent.includes('Error') || textContent.includes('Fail');

    let containerClass = "my-8 p-6 bg-cobalt-tint dark:bg-cobalt-tint border-l-4 border-cobalt rounded-r-lg";
    let bodyClass = "text-dark dark:text-light";
    let label = "NOTE";

    if (isWarning) {
        containerClass = "my-8 p-6 bg-[#FEF3C7] dark:bg-[#3A2E0A] border-l-4 border-amber-500 rounded-r-lg";
        bodyClass = "text-[#92400E] dark:text-[#FCD34D]";
        label = "CAUTION";
    } else if (isError) {
        containerClass = "my-8 p-6 bg-red-50 dark:bg-red-950/40 border-l-4 border-red-600 rounded-r-lg";
        bodyClass = "text-[#991B1B] dark:text-[#FCA5A5]";
        label = "WARNING";
    }

    const structuralClasses = "[&_p]:mb-2 [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-2 [&_li]:mb-1 [&_strong]:font-bold [&_a]:underline";

    return (
        <div className={`${containerClass} not-prose text-base leading-relaxed`}>
            <p className="text-sm font-bold uppercase tracking-wider mb-2">{label}</p>
            <div className={`space-y-1 ${bodyClass} ${structuralClasses}`}>
                {children}
            </div>
        </div>
    );
};

export default Blockquote;
