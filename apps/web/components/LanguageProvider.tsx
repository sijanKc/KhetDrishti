"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { translations, type Language, type TranslationContent } from "@/lib/i18n";

const STORAGE_KEY = "khetdrishti-lang";
const listeners = new Set<() => void>();
let fallbackLang: Language = "ne";

interface LanguageContextValue {
  lang: Language;
  setLang: (nextLang: Language) => void;
  t: TranslationContent;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

// Reads the saved language safely from localStorage on the client.
function getSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ne") {
      return saved;
    }
  } catch {
    return fallbackLang;
  }
  return "ne";
}

// Always returns Nepali ("ne") during server rendering and initial hydration.
function getServerSnapshot(): Language {
  return "ne";
}

// Subscribes to both local toggle clicks and changes from other browser tabs.
function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

// Wraps the app and shares the selected language ("ne" or "en") across all components.
export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Keep the HTML lang attribute updated for accessibility and screen readers.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Save the chosen language in localStorage and notify all subscribed components.
  function setLang(nextLang: Language) {
    fallbackLang = nextLang;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors so the toggle still works in memory.
    }
    listeners.forEach((callback) => callback());
  }

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t: translations[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// Helper hook for any component that needs the current language or text dictionary.
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider");
  }
  return context;
}
