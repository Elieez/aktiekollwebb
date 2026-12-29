"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
    theme: "dark",
    toggle: () => {},
});

export function useTheme() {
    return useContext(ThemeContext);
}

const LIGHT = "(prefers-color-scheme: light)";
const listeners = new Set<() => void>();
// Used when localStorage is blocked, so the button still works for this visit.
let chosen: Theme | null = null;

function subscribe(onChange: () => void) {
    const media = window.matchMedia(LIGHT);
    listeners.add(onChange);
    media.addEventListener("change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
        listeners.delete(onChange);
        media.removeEventListener("change", onChange);
        window.removeEventListener("storage", onChange);
    };
}

/** The visitor's own choice if they made one, otherwise the device setting. */
function currentTheme(): Theme {
    let stored: string | null = chosen;
    try {
        stored = localStorage.getItem("theme") ?? chosen;
    } catch { /* storage blocked */ }
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia(LIGHT).matches ? "light" : "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useSyncExternalStore<Theme>(subscribe, currentTheme, () => "dark");

    // Read the theme again here: during hydration `theme` is still the server's "dark",
    // and using it would undo the class the inline script in layout.tsx already set.
    useEffect(() => {
        document.documentElement.classList.toggle("light", currentTheme() === "light");
    }, [theme]);

    const toggle = useCallback(() => {
        chosen = currentTheme() === "dark" ? "light" : "dark";
        try {
            localStorage.setItem("theme", chosen);
        } catch { /* storage blocked */ }
        listeners.forEach((l) => l());
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, toggle }}>
            {children}
        </ThemeContext.Provider>
    );
}
