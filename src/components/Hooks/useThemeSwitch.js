"use client";

import { useEffect, useState } from "react";

export function useThemeSwitch() {
  const preferDarkQuery = "(prefers-color-scheme: dark)";
  const storageKey = "theme";

  const applyTheme = (theme, persist = false) => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    if (persist) {
      try {
        window.localStorage.setItem(storageKey, theme);
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    }
  };

  const getUserPreference = () => {
    try {
      const userPref = window.localStorage.getItem(storageKey);
      if (userPref === "dark" || userPref === "light") {
        return userPref;
      }
    } catch {
      // Ignore storage access errors
    }
    return window.matchMedia(preferDarkQuery).matches ? "dark" : "light";
  };

  // Decided default is light; the effect below applies the stored /
  // system preference on mount.
  const [mode, setModeState] = useState("light");

  useEffect(() => {
    const initial = getUserPreference();
    setModeState(initial);
    applyTheme(initial, false);

    const mediaQuery = window.matchMedia(preferDarkQuery);
    const handleChange = () => {
      // Only follow OS theme change if user hasn't explicitly saved a preference
      try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored === "dark" || stored === "light") return;
      } catch {
        // ignore
      }
      const nextMode = mediaQuery.matches ? "dark" : "light";
      setModeState(nextMode);
      applyTheme(nextMode, false);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const setMode = (nextTheme) => {
    setModeState(nextTheme);
    applyTheme(nextTheme, true);
  };

  return [mode, setMode];
}
