/**
 * Animation Utilities
 * CSS-based animations using native Web APIs
 */

// Animation classes for scroll-triggered animations
export const fadeInUp = {
    initial: 'opacity-0 translate-y-8',
    animate: 'opacity-100 translate-y-0',
    transition: 'transition-smooth',
};

export const fadeIn = {
    initial: 'opacity-0',
    animate: 'opacity-100',
    transition: 'transition-smooth',
};

export const scaleIn = {
    initial: 'opacity-0 scale-95',
    animate: 'opacity-100 scale-100',
    transition: 'transition-smooth',
};

export const slideInLeft = {
    initial: 'opacity-0 -translate-x-8',
    animate: 'opacity-100 translate-x-0',
    transition: 'transition-smooth',
};

export const slideInRight = {
    initial: 'opacity-0 translate-x-8',
    animate: 'opacity-100 translate-x-0',
    transition: 'transition-smooth',
};

// Stagger animation delays
export const staggerChildren = (index, delay = 100) => {
    return {
        style: {
            animationDelay: `${index * delay}ms`,
        },
    };
};

// Hover animations
export const hoverLift = 'hover:-translate-y-1 transition-transform duration-300 ease-out';
export const hoverScale = 'hover:scale-105 transition-transform duration-300 ease-out';
export const hoverGlow = 'hover:shadow-lg transition-shadow duration-300 ease-out';

// Loading animations
export const pulse = 'animate-pulse';
export const spin = 'animate-spin';
export const bounce = 'animate-bounce';

// Glassmorphism effect
export const glassEffect = 'glass backdrop-blur-lg';

// Gradient backgrounds
export const gradientPrimary = 'bg-gradient-to-r from-primary to-accent';
export const gradientSecondary = 'bg-gradient-to-r from-secondary to-primary';
export const gradientDark = 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900';

export default {
    fadeInUp,
    fadeIn,
    scaleIn,
    slideInLeft,
    slideInRight,
    staggerChildren,
    hoverLift,
    hoverScale,
    hoverGlow,
    pulse,
    spin,
    bounce,
    glassEffect,
    gradientPrimary,
    gradientSecondary,
    gradientDark,
};
