"use client";

import type { SearchResponse } from "@/types";
import ResultCard from "./ResultCard";
import { useLanguage } from "@/contexts/LanguageContext";

interface SearchResultsProps {
  results: SearchResponse;
}

export default function SearchResults({ results }: SearchResultsProps) {
  const { t } = useLanguage();
  
  if (results.results.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-600">{t("result.noResults")}</p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="mb-4 text-sm text-gray-600">
        {t("result.total")} {results.total} {t("result.results")} for "{results.query}"
      </div>

      <div className="space-y-4">
        {results.results.map((result, index) => (
          <ResultCard key={`${result.type}-${result.id}-${index}`} result={result} />
        ))}
      </div>
    </div>
  );
}

