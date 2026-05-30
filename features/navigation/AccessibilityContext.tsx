"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";
type TextSize = "sm" | "md" | "lg" | "xl";

interface AccessibilityContextProps {
  theme: Theme;
  setTheme: (t: Theme) => void;
  textSize: TextSize;
  setTextSize: (s: TextSize) => void;
  highContrast: boolean;
  setHighContrast: (c: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (m: boolean) => void;
  dyslexicFont: boolean;
  setDyslexicFont: (d: boolean) => void;
}

const AccessibilityContext = createContext<AccessibilityContextProps | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [textSize, setTextSizeState] = useState<TextSize>("md");
  const [highContrast, setHighContrastState] = useState(false);
  const [reduceMotion, setReduceMotionState] = useState(false);
  const [dyslexicFont, setDyslexicFontState] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Load from localStorage
    const savedTheme = localStorage.getItem("bee-theme") as Theme;
    const savedTextSize = localStorage.getItem("bee-text-size") as TextSize;
    const savedHighContrast = localStorage.getItem("bee-high-contrast") === "true";
    const savedReduceMotion = localStorage.getItem("bee-reduce-motion") === "true";
    const savedDyslexicFont = localStorage.getItem("bee-dyslexic-font") === "true";

    if (savedTheme) setThemeState(savedTheme);
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setThemeState("dark");

    if (savedTextSize) setTextSizeState(savedTextSize);
    if (savedHighContrast) setHighContrastState(savedHighContrast);
    if (savedReduceMotion) setReduceMotionState(savedReduceMotion);
    if (savedDyslexicFont) setDyslexicFontState(savedDyslexicFont);

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;

    // Apply theme
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("bee-theme", theme);

    // Apply text size classes
    root.classList.remove("text-size-sm", "text-size-md", "text-size-lg", "text-size-xl");
    root.classList.add(`text-size-${textSize}`);
    localStorage.setItem("bee-text-size", textSize);

    // Apply high contrast
    if (highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }
    localStorage.setItem("bee-high-contrast", String(highContrast));

    // Apply reduce motion
    if (reduceMotion) {
      root.classList.add("reduce-motion");
    } else {
      root.classList.remove("reduce-motion");
    }
    localStorage.setItem("bee-reduce-motion", String(reduceMotion));

    // Apply dyslexic font
    if (dyslexicFont) {
      root.classList.add("font-dyslexic");
    } else {
      root.classList.remove("font-dyslexic");
    }
    localStorage.setItem("bee-dyslexic-font", String(dyslexicFont));
  }, [theme, textSize, highContrast, reduceMotion, dyslexicFont, mounted]);

  const setTheme = (t: Theme) => setThemeState(t);
  const setTextSize = (s: TextSize) => setTextSizeState(s);
  const setHighContrast = (c: boolean) => setHighContrastState(c);
  const setReduceMotion = (m: boolean) => setReduceMotionState(m);
  const setDyslexicFont = (d: boolean) => setDyslexicFontState(d);

  return (
    <AccessibilityContext.Provider
      value={{
        theme,
        setTheme,
        textSize,
        setTextSize,
        highContrast,
        setHighContrast,
        reduceMotion,
        setReduceMotion,
        dyslexicFont,
        setDyslexicFont,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}
