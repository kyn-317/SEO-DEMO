"use client";

import { useState, FormEvent } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

type SearchMode = "search" | "workflow";

interface SearchFormProps {
  onSearch: (keyword: string, filters?: any) => void;
  onWorkflowSearch: (query: string) => void;
  loading: boolean;
  searchMode: SearchMode;
  onModeChange: (mode: SearchMode) => void;
}

export default function SearchForm({ 
  onSearch, 
  onWorkflowSearch, 
  loading, 
  searchMode,
  onModeChange 
}: SearchFormProps) {
  const { t } = useLanguage();
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState({
    country: "",
    city: "",
    category: "",
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      if (searchMode === "workflow") {
        onWorkflowSearch(keyword);
      } else {
        const activeFilters = Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== "")
        );
        onSearch(keyword, Object.keys(activeFilters).length > 0 ? activeFilters : undefined);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mb-8">
      {/* Search Mode Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t("search.mode")}
        </label>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="searchMode"
              value="search"
              checked={searchMode === "search"}
              onChange={() => onModeChange("search")}
              className="mr-2"
              disabled={loading}
            />
            <span className="text-sm text-gray-700">{t("search.mode.normal")}</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="searchMode"
              value="workflow"
              checked={searchMode === "workflow"}
              onChange={() => onModeChange("workflow")}
              className="mr-2"
              disabled={loading}
            />
            <span className="text-sm text-gray-700">{t("search.mode.workflow")}</span>
          </label>
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="keyword" className="block text-sm font-medium text-gray-700 mb-2">
          {searchMode === "workflow" ? t("search.query") : t("search.keyword")}
        </label>
        <input
          type="text"
          id="keyword"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={
            searchMode === "workflow"
              ? t("search.placeholder.workflow")
              : t("search.placeholder.normal")
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading}
        />
      </div>

      {searchMode === "search" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
              {t("filter.country")}
            </label>
            <input
              type="text"
              id="country"
              value={filters.country}
              onChange={(e) => setFilters({ ...filters, country: e.target.value })}
              placeholder={t("filter.placeholder.country")}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
              {t("filter.city")}
            </label>
            <input
              type="text"
              id="city"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              placeholder={t("filter.placeholder.city")}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              {t("filter.category")}
            </label>
            <input
              type="text"
              id="category"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              placeholder={t("filter.placeholder.category")}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !keyword.trim()}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading 
          ? t("search.loading")
          : searchMode === "workflow" 
            ? t("search.button.workflow")
            : t("search.button")}
      </button>
    </form>
  );
}

