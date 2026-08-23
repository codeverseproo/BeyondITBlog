import React from 'react';

const Callout = ({ type = 'default', title, children }) => {
    const styles = {
        default: {
            box: 'bg-gray-50 dark:bg-gray-800 border-gray-500',
            title: 'text-gray-800 dark:text-gray-200',
            body: 'text-gray-700 dark:text-gray-300 marker:text-gray-500',
            icon: '💡'
        },
        warning: {
            box: 'bg-amber-50 dark:bg-amber-900/20 border-amber-500',
            title: 'text-amber-800 dark:text-amber-200',
            body: 'text-gray-800 dark:text-gray-200 marker:text-amber-500',
            icon: '⚡'
        },
        error: {
            box: 'bg-rose-50 dark:bg-rose-900/10 border-rose-500',
            title: 'text-rose-700 dark:text-rose-300',
            body: 'text-rose-800 dark:text-rose-200 marker:text-rose-500',
            icon: '🛑'
        }
    };

    const style = styles[type] || styles.default;

    return (
        <div className={`my-8 p-6 border-l-4 rounded-r-lg shadow-sm ${style.box}`}>
            <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{style.icon}</span>
                <h3 className={`m-0 font-bold text-lg uppercase tracking-wide ${style.title}`}>
                    {title}
                </h3>
            </div>
            <div className={`space-y-3 font-medium ${style.body}`}>
                {children}
            </div>
        </div>
    );
};

export default Callout;
