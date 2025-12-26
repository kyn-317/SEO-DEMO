"use client";

import { useState } from "react";
import Link from "next/link";
import SearchForm from "./SearchForm";
import SearchResults from "./SearchResults";
import WorkflowResults from "./WorkflowResults";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchResponse, WorkflowResponse } from "@/types";

type SearchMode = "search" | "workflow";

export default function SearchPage() {
  const { t, language } = useLanguage();
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [workflowResults, setWorkflowResults] = useState<WorkflowResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchMode, setSearchMode] = useState<SearchMode>("search");

  const handleSearch = async (keyword: string, filters?: any) => {
    setLoading(true);
    setError(null);
    setWorkflowResults(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          keyword,
          filters,
          limit: 10,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data: SearchResponse = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleWorkflowSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch("/api/workflow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          language,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Workflow failed");
      }

      const data: WorkflowResponse = await response.json();
      setWorkflowResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-4">
          <Link
            href="/db"
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors text-sm font-medium"
          >
            {t("db.button.viewDb")}
          </Link>
          <LanguageSwitcher />
        </div>
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-900">
          {t("search.title")}
        </h1>
        <p className="text-center text-gray-600 mb-8">
          {t("search.subtitle")}
        </p>

        <SearchForm 
          onSearch={handleSearch} 
          onWorkflowSearch={handleWorkflowSearch}
          loading={loading} 
          searchMode={searchMode}
          onModeChange={setSearchMode}
        />

        {error && (
          <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {results && <SearchResults results={results} />}
        {workflowResults && <WorkflowResults results={workflowResults} />}
      </div>
    </div>
  );
}

