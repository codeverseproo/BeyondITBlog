import React from 'react';

const Blockquote = ({ children }) => {
    // Convert children to string to check for keywords
    let textContent = '';
    React.Children.forEach(children, (child) => {
        if (typeof child === 'string') {
            textContent += child;
        } else if (child.props && child.props.children) {
            // Handle nested elements like <p> or <strong>
            if (Array.isArray(child.props.children)) {
                child.props.children.forEach(c => {
                    if (typeof c === 'string') textContent += c;
                    else if (c.props && c.props.children) textContent += c.props.children; // deeper nesting if needed
                });
            } else if (typeof child.props.children === 'string') {
                textContent += child.props.children;
            }
        }
    });

    const isWarning = textContent.includes('TL;DR') || textContent.includes('Warning');
    const isError = textContent.includes('Error') || textContent.includes('Fail');

    // Default Style (Blue/Gray)
    let containerClass = "my-8 p-6 bg-slate-50 dark:bg-slate-900/50 border-l-4 border-slate-500 rounded-r-lg shadow-sm";
    let bodyClass = "text-slate-700 dark:text-slate-300";
    let icon = "💡";

    if (isWarning) {
        // Amber Style
        containerClass = "my-8 p-6 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-r-lg shadow-sm";
        bodyClass = "text-amber-900/90 dark:text-amber-100/90";
        icon = "⚡";
    } else if (isError) {
        // Red/Rose Style
        containerClass = "my-8 p-6 bg-rose-50 dark:bg-rose-900/10 border-l-4 border-rose-500 rounded-r-lg shadow-sm";
        bodyClass = "text-rose-900/90 dark:text-rose-100/90";
        icon = "🛑";
    }

    // Explicitly style children to enforce structure even with not-prose
    // [&_p]:mb-2 -> Paragraphs have bottom margin
    // [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-2 -> Unordered lists have bullets and margin
    // [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-2 -> Ordered lists have numbers and margin
    // [&_li]:mb-1 -> List items have slight spacing
    // [&_strong]:font-bold -> Strong text is bold
    // [&_a]:underline -> Links are underlined
    const structuralClasses = "[&_p]:mb-2 [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-2 [&_li]:mb-1 [&_strong]:font-bold [&_a]:underline";

    return (
        <div className={`${containerClass} not-prose text-base leading-relaxed`}>
            <div className="flex gap-4">
                <div className="text-2xl select-none pt-1">{icon}</div>
                <div className={`space-y-1 flex-1 ${bodyClass} ${structuralClasses}`}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Blockquote;
