"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import Cookie from "js-cookie";

type Theme = "light" | "dark";
type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Matches the themeColor values in app/layout.tsx. The app themes by class, so the
// OS-media theme-color tags are wrong whenever the user's choice differs from the OS.
const THEME_COLOR: Record<Theme, string> = { light: "#fafaf8", dark: "#0e0e0d" };

function syncThemeColor(theme: Theme) {
  document.documentElement.style.colorScheme = theme;
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", THEME_COLOR[theme]));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const initial = document.documentElement.classList.contains("dark") ? "dark" : "light";
    setThemeState(initial);
    syncThemeColor(initial);
  }, []);

  const setTheme = useCallback((nextTheme: Theme) => {
    const root = document.documentElement;
    root.classList.add("no-transitions");

    if (nextTheme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }

    Cookie.set("color-theme", nextTheme, { expires: 365 });
    syncThemeColor(nextTheme);
    setThemeState(nextTheme);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove("no-transitions");
      });
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeContext.Provider value={{ theme, setTheme }}>
        {children}
      </ThemeContext.Provider>
    </MotionConfig>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
