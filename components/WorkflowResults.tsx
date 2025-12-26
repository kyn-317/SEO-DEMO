"use client";

import type { WorkflowResponse } from "@/types";
import RecommendationCard from "./RecommendationCard";
import { useLanguage } from "@/contexts/LanguageContext";

interface WorkflowResultsProps {
  results: WorkflowResponse;
}

export default function WorkflowResults({ results }: WorkflowResultsProps) {
  const { t, language } = useLanguage();
  
  if (results.recommendations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-600">{t("workflow.noRecommendations")}</p>
      </div>
    );
  }

  const getLocale = () => {
    if (language === "kr") return "ko-KR";
    if (language === "jp") return "ja-JP";
    return "en-US";
  };

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {t("workflow.recommendations")} {results.total}{t("result.results")}
        </div>
        {results.cached && (
          <div className="text-xs text-green-600 bg-green-100 px-3 py-1 rounded-full">
            {t("workflow.cached")} ({t("result.similarity")}: {(results.similarity! * 100).toFixed(1)}%)
          </div>
        )}
      </div>

      {results.query && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-gray-700">
          <strong>{t("workflow.query")}:</strong>{" "}
          {results.query.place && <span>{t("workflow.query.place")}: {results.query.place}</span>}
          {results.query.date && (
            <span className="ml-2">{t("workflow.query.date")}: {new Date(results.query.date).toLocaleDateString(getLocale())}</span>
          )}
          {results.query.preferredEventType && (
            <span className="ml-2">{t("workflow.query.eventType")}: {results.query.preferredEventType}</span>
          )}
          {results.query.departureCity && (
            <span className="ml-2">{t("workflow.query.departureCity")}: {results.query.departureCity}</span>
          )}
        </div>
      )}

      <div className="space-y-6">
        {results.recommendations.map((recommendation, index) => (
          <RecommendationCard
            key={`${recommendation.destination.id}-${index}`}
            recommendation={recommendation}
            rank={index + 1}
          />
        ))}
      </div>
    </div>
  );
}

