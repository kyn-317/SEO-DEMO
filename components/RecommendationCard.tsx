"use client";

import type { WorkflowRecommendation } from "@/types";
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

interface RecommendationCardProps {
  recommendation: WorkflowRecommendation;
  rank: number;
}

export default function RecommendationCard({ recommendation, rank }: RecommendationCardProps) {
  const { t } = useLanguage();
  const { destination, events, transportations, attractions, score } = recommendation;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
            {rank}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{destination.name}</h3>
            <p className="text-sm text-gray-600">
              {destination.country}, {destination.city}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">{t("recommendation.score")}</div>
          <div className="text-lg font-semibold text-blue-600">
            {(score * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Description */}
      {destination.description && (
        <p className="text-gray-700 mb-4">{destination.description}</p>
      )}

      {/* Events */}
      {events.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <span className="text-purple-600">🎉</span>
            {t("recommendation.events")} ({events.length}{t("result.results")})
          </h4>
          <div className="space-y-2">
            {events.slice(0, 5).map((event) => (
              <div
                key={event.id}
                className="bg-purple-50 rounded-lg p-3 border border-purple-200"
              >
                <div className="font-medium text-gray-900">{event.name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {event.startDate && (
                    <span className="mr-3">
                      📅 {format(new Date(event.startDate), "yyyy-MM-dd")}
                      {event.endDate &&
                        ` ~ ${format(new Date(event.endDate), "yyyy-MM-dd")}`}
                    </span>
                  )}
                  {event.category && (
                    <span className="mr-3">🏷️ {event.category}</span>
                  )}
                  {event.price !== null && event.price !== undefined && (
                    <span className="mr-3">💰 {event.price.toLocaleString()}{t("label.currency")}</span>
                  )}
                </div>
                {event.location && (
                  <div className="text-xs text-gray-500 mt-1">📍 {event.location}</div>
                )}
                {event.description && (
                  <p className="text-sm text-gray-700 mt-1">{event.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transportations */}
      {transportations.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <span className="text-orange-600">🚌</span>
            {t("recommendation.transportations")} ({transportations.length}{t("result.results")})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {transportations.slice(0, 4).map((transportation) => (
              <div
                key={transportation.id}
                className="bg-orange-50 rounded-lg p-3 border border-orange-200"
              >
                <div className="font-medium text-gray-900">
                  {transportation.type} - {transportation.provider || "Provider"}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  <div>📍 {transportation.from} → {transportation.to}</div>
                  <div className="flex gap-3 mt-1">
                    <span>💰 {transportation.price.toLocaleString()}{t("label.currency")}</span>
                    {transportation.duration && (
                      <span>⏱️ {formatDuration(transportation.duration, t)}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attractions */}
      {attractions.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <span className="text-green-600">🏛️</span>
            {t("recommendation.attractions")} ({attractions.length}{t("result.results")})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {attractions.slice(0, 6).map((attraction) => (
              <div
                key={attraction.id}
                className="bg-green-50 rounded-lg p-3 border border-green-200"
              >
                <div className="font-medium text-gray-900">{attraction.name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {attraction.category && (
                    <span className="mr-2">🏷️ {attraction.category}</span>
                  )}
                  {attraction.rating && (
                    <span className="mr-2">⭐ {attraction.rating.toFixed(1)}</span>
                  )}
                  {attraction.price !== null && attraction.price !== undefined && (
                    <span>💰 {attraction.price.toLocaleString()}{t("label.currency")}</span>
                  )}
                </div>
                {attraction.address && (
                  <div className="text-xs text-gray-500 mt-1">📍 {attraction.address}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state message */}
      {events.length === 0 && transportations.length === 0 && attractions.length === 0 && (
        <div className="text-center text-gray-500 py-4">
          {t("recommendation.noInfo")}
        </div>
      )}
    </div>
  );
}

