"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import translations from "@/translations";

export type Language = "en" | "kr" | "jp";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "app_language";
const DEFAULT_LANGUAGE: Language = "en";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load language from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLanguage = localStorage.getItem(STORAGE_KEY) as Language;
      if (savedLanguage && (savedLanguage === "en" || savedLanguage === "kr" || savedLanguage === "jp")) {
        setLanguageState(savedLanguage);
      }
      setIsLoaded(true);
    }
  }, []);

  // Save language to localStorage when changed
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, lang);
      // Update HTML lang attribute
      document.documentElement.lang = lang === "kr" ? "ko" : lang === "jp" ? "ja" : "en";
    }
  };

  // Update HTML lang attribute when language changes
  useEffect(() => {
    if (isLoaded && typeof window !== "undefined") {
      document.documentElement.lang = language === "kr" ? "ko" : language === "jp" ? "ja" : "en";
    }
  }, [language, isLoaded]);

  // Translation function
  const t = (key: string): string => {
    return translations[language]?.[key] || translations[DEFAULT_LANGUAGE]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

