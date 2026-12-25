import { create } from "zustand";

const STORAGE_KEY = "theme";

const readTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // storage band ho to system theme use karo
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
};

const initialTheme = readTheme();
applyTheme(initialTheme);

export const useUiStore = create((set, get) => ({
  theme: initialTheme,
  toggleTheme: () => {
    const theme = get().theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // save na ho to bhi is session mein theme chalegi
    }
    set({ theme });
  },
}));
