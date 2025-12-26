"use client";

import type { SearchResult } from "@/types";
import { format } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";

// Helper function to format duration in minutes to readable string
function formatDuration(minutes: number, t: (key: string) => string): string {
  if (minutes < 60) {
    return `${minutes}${t("label.minutes")}`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}${t("label.hours")} ${mins}${t("label.minutes")}` : `${hours}${t("label.hours")}`;
}

interface ResultCardProps {
  result: SearchResult;
}

export default function ResultCard({ result }: ResultCardProps) {
  const { t } = useLanguage();
  const { type, data, score, relatedData } = result;

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      destination: t("result.type.destination"),
      attraction: t("result.type.attraction"),
      event: t("result.type.event"),
      transportation: t("result.type.transportation"),
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      destination: "bg-blue-100 text-blue-800",
      attraction: "bg-green-100 text-green-800",
      event: "bg-purple-100 text-purple-800",
      transportation: "bg-orange-100 text-orange-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTypeColor(type)}`}>
            {getTypeLabel(type)}
          </span>
          <span className="text-xs text-gray-500">{t("result.similarity")}: {(score * 100).toFixed(1)}%</span>
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2">{data.name}</h3>

      {type === "destination" && (
        <div className="space-y-2">
          <p className="text-gray-700">{data.description}</p>
          <div className="flex gap-4 text-sm text-gray-600">
            <span>📍 {data.country}, {data.city}</span>
          </div>
          {relatedData.attractions && relatedData.attractions.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold text-gray-800 mb-2">{t("result.attractions")} ({relatedData.attractions.length}{t("result.results")})</h4>
              <div className="flex flex-wrap gap-2">
                {relatedData.attractions.slice(0, 3).map((attraction: any) => (
                  <span key={attraction.id} className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {attraction.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {type === "attraction" && (
        <div className="space-y-2">
          <p className="text-gray-700">{data.description}</p>
          <div className="flex gap-4 text-sm text-gray-600">
            {data.address && <span>📍 {data.address}</span>}
            {data.price !== null && data.price !== undefined && (
              <span>💰 {data.price.toLocaleString()}{t("label.currency")}</span>
            )}
            {data.rating && <span>⭐ {data.rating}</span>}
            {data.category && <span>🏷️ {data.category}</span>}
          </div>
          {data.openingHours && (
            <p className="text-sm text-gray-600">🕐 {data.openingHours}</p>
          )}
          {relatedData.destination && (
            <p className="text-sm text-gray-500 mt-2">
              {t("result.location")}: {relatedData.destination.name}, {relatedData.destination.country}
            </p>
          )}
        </div>
      )}

      {type === "event" && (
        <div className="space-y-2">
          <p className="text-gray-700">{data.description}</p>
          <div className="flex gap-4 text-sm text-gray-600">
            {data.startDate && (
              <span>📅 {format(new Date(data.startDate), "yyyy-MM-dd")}</span>
            )}
            {data.price !== null && data.price !== undefined && (
              <span>💰 {data.price.toLocaleString()}{t("label.currency")}</span>
            )}
            {data.category && <span>🏷️ {data.category}</span>}
          </div>
          {data.location && <p className="text-sm text-gray-600">📍 {data.location}</p>}
          {relatedData.destination && (
            <p className="text-sm text-gray-500 mt-2">
              {t("result.location")}: {relatedData.destination.name}, {relatedData.destination.country}
            </p>
          )}
        </div>
      )}

      {type === "transportation" && (
        <div className="space-y-2">
          <p className="text-gray-700">{data.description || `${data.from} → ${data.to}`}</p>
          <div className="flex gap-4 text-sm text-gray-600">
            <span>🚌 {data.type}</span>
            <span>💰 {data.price.toLocaleString()}{t("label.currency")}</span>
            {data.duration && (
              <span>⏱️ {formatDuration(data.duration, t)}</span>
            )}
            {data.provider && <span>🏢 {data.provider}</span>}
          </div>
          <p className="text-sm text-gray-600">📍 {data.from} → {data.to}</p>
          {relatedData.destination && (
            <p className="text-sm text-gray-500 mt-2">
              {t("result.destination")}: {relatedData.destination.name}, {relatedData.destination.country}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

