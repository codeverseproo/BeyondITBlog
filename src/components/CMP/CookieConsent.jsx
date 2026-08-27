'use client';

import { useState, useEffect } from 'react';

const CONSENT_KEY = 'cookie-consent-v1';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) {
      setShowBanner(true);
    } else {
      applyConsent(consent);
    }
  }, []);

  const applyConsent = (choice) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        'analytics_storage': choice === 'accepted' ? 'granted' : 'denied',
        'ad_storage': choice === 'accepted' ? 'granted' : 'denied',
        'ad_user_data': choice === 'accepted' ? 'granted' : 'denied',
        'ad_personalization': choice === 'accepted' ? 'granted' : 'denied',
      });
    }
  };

  const acceptAll = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    applyConsent('accepted');
    setShowBanner(false);
  };

  const rejectAll = () => {
    localStorage.setItem(CONSENT_KEY, 'rejected');
    applyConsent('rejected');
    setShowBanner(false);
  };

  if (!mounted || !showBanner) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-dark dark:bg-light p-4 shadow-lg border-t border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm text-light dark:text-dark">
            We use cookies for analytics and advertising to improve your experience.{' '}
            <a href="/privacy-policy" className="underline hover:opacity-75">
              Learn more
            </a>
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={rejectAll}
            className="px-4 py-2 text-sm border border-current rounded hover:opacity-75 transition-opacity"
            aria-label="Reject all cookies"
          >
            Reject All
          </button>
          <button
            onClick={acceptAll}
            className="px-4 py-2 text-sm bg-accent text-light dark:bg-accentDark dark:text-dark rounded hover:opacity-75 transition-opacity"
            aria-label="Accept all cookies"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
