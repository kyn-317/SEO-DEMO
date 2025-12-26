"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: "en" as const, label: "English", flag: "🇺🇸" },
    { code: "kr" as const, label: "한국어", flag: "🇰🇷" },
    { code: "jp" as const, label: "日本語", flag: "🇯🇵" },
  ];

  return (
    <div className="flex items-center gap-2 bg-white rounded-lg shadow-sm p-2 border border-gray-200">
      <span className="text-sm text-gray-600 mr-1">🌐</span>
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLanguage(lang.code)}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            language === lang.code
              ? "bg-blue-600 text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
          title={lang.label}
        >
          <span className="mr-1">{lang.flag}</span>
          <span className="hidden sm:inline">{lang.code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

