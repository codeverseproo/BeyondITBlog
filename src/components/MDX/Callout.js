import React from 'react';

// Callout (spec 02 §2.6): label in capitals, no emoji, no icon that
// replaces the word. Cobalt = NOTE, amber = CAUTION, red = WARNING.
const Callout = ({ type = 'default', title, children }) => {
    const styles = {
        default: {
            box: 'bg-cobalt-tint dark:bg-cobalt-tint border-cobalt',
            title: 'text-dark dark:text-light',
            body: 'text-dark dark:text-light',
            label: 'NOTE',
        },
        warning: {
            box: 'bg-[#FEF3C7] dark:bg-[#3A2E0A] border-amber-500',
            title: 'text-[#92400E] dark:text-[#FCD34D]',
            body: 'text-[#92400E] dark:text-[#FCD34D]',
            label: 'CAUTION',
        },
        error: {
            box: 'bg-red-50 dark:bg-red-950/40 border-red-600',
            title: 'text-[#991B1B] dark:text-[#FCA5A5]',
            body: 'text-[#991B1B] dark:text-[#FCA5A5]',
            label: 'WARNING',
        }
    };

    const style = styles[type] || styles.default;

    return (
        <div className={`my-8 p-6 border-l-4 rounded-r-lg ${style.box}`}>
            <p className={`m-0 font-bold text-sm uppercase tracking-wider mb-2 ${style.title}`}>
                {title || style.label}
            </p>
            <div className={`space-y-3 font-medium ${style.body}`}>
                {children}
            </div>
        </div>
    );
};

export default Callout;
