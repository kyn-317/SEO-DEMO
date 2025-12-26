"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { transformForLanguage } from "@/lib/i18n";
import type {
  Destination,
  Attraction,
  Event,
  Transportation,
} from "@/types";

type TableName = "destinations" | "attractions" | "events" | "transportations" | "embeddings";

interface TableCounts {
  destinations: number;
  attractions: number;
  events: number;
  transportations: number;
  embeddings: number;
}

interface EmbeddingData {
  id: string;
  contentId: string;
  contentType: string;
  content: string;
  metadata: string | null;
  createdAt: Date;
}

export default function DatabaseViewPage() {
  const { t, language } = useLanguage();
  const [counts, setCounts] = useState<TableCounts | null>(null);
  const [selectedTable, setSelectedTable] = useState<TableName | null>(null);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clearingEmbeddings, setClearingEmbeddings] = useState(false);

  useEffect(() => {
    fetchCounts();
  }, []);

  const fetchCounts = async () => {
    try {
      const response = await fetch("/api/db");
      if (!response.ok) throw new Error("Failed to fetch counts");
      const result = await response.json();
      setCounts(result.counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    }
  };

  const fetchTableData = async (table: TableName) => {
    setLoading(true);
    setError(null);
    setSelectedTable(table);

    try {
      const response = await fetch(`/api/db?table=${table}&limit=100&language=${language}`);
      if (!response.ok) throw new Error("Failed to fetch table data");
      const result = await response.json();
      setData(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load table data");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date | string) => {
    const locale = language === "kr" ? "ko-KR" : language === "jp" ? "ja-JP" : "en-US";
    return new Date(date).toLocaleString(locale);
  };

  const formatPrice = (price: number | null | undefined) => {
    if (price === null || price === undefined) return "-";
    const currency = t("label.currency");
    return `${price.toLocaleString()}${currency}`;
  };

  const getTableLabel = (table: string) => {
    const labels: Record<string, string> = {
      destinations: t("db.table.destinations"),
      attractions: t("db.table.attractions"),
      events: t("db.table.events"),
      transportations: t("db.table.transportations"),
      embeddings: t("db.table.embeddings"),
    };
    return labels[table] || table;
  };

  const clearEmbeddings = async () => {
    if (!confirm(t("db.confirmClear"))) {
      return;
    }

    setClearingEmbeddings(true);
    setError(null);

    try {
      const response = await fetch("/api/db?table=embeddings", {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to clear embeddings");
      }

      const result = await response.json();
      console.log(`Deleted ${result.deletedCount} embeddings`);
      
      // Update counts
      setCounts(result.counts);
      
      // Clear selected table data if embeddings was selected
      if (selectedTable === "embeddings") {
        setData([]);
      }

      alert(t("db.cleared").replace("{count}", result.deletedCount.toString()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear embeddings");
    } finally {
      setClearingEmbeddings(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-4">
          <Link
            href="/"
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors text-sm font-medium"
          >
            ← {t("search.title")}
          </Link>
          <LanguageSwitcher />
        </div>
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-900">
          {t("db.title")}
        </h1>

        {/* Table Counts */}
        {counts && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            {Object.entries(counts).map(([table, count]) => (
              <button
                key={table}
                onClick={() => fetchTableData(table as TableName)}
                className={`bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-left ${
                  selectedTable === table ? "ring-2 ring-blue-500" : ""
                }`}
              >
                <div className="text-sm text-gray-600 mb-1">
                  {getTableLabel(table)}
                </div>
                <div className="text-3xl font-bold text-gray-900">{count}</div>
                <div className="text-xs text-gray-500 mt-1">{t("db.clickToView")}</div>
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Table Data */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-600">{t("db.loading")}</div>
          </div>
        )}

        {!loading && selectedTable && data.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                {getTableLabel(selectedTable)} ({data.length}{t("result.results")})
              </h2>
              {selectedTable === "embeddings" && (
                <button
                  onClick={clearEmbeddings}
                  disabled={clearingEmbeddings}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {clearingEmbeddings ? t("db.clearing") : t("db.clearEmbeddings")}
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              {selectedTable === "destinations" && (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.id")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.name")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.country")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.city")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.description")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.relatedData")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.createdAt")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((item: any) => {
                      const transformedItem = transformForLanguage(item, language);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900 font-mono">
                            {item.id.slice(0, 8)}...
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {item.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.country}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.city}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                            {transformedItem.description}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {t("db.relatedData.attractions")}: {item._count?.attractions || 0}, {t("db.relatedData.events")}:{" "}
                            {item._count?.events || 0}, {t("db.relatedData.transportations")}:{" "}
                            {item._count?.transportations || 0}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {formatDate(item.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {selectedTable === "attractions" && (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.name")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.category")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.price")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.rating")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.description")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("result.destination")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.address")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((item: Attraction & { destination: any }) => {
                      const transformedItem = transformForLanguage(item, language);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {item.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.category}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {formatPrice(item.price)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.rating ? `⭐ ${item.rating.toFixed(1)}` : "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                            {transformedItem.description}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.destination?.name} ({item.destination?.city})
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                            {item.address || "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {selectedTable === "events" && (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.name")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.category")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.startDate")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.endDate")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.price")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.description")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.location")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("result.destination")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((item: Event & { destination: any }) => {
                      const transformedItem = transformForLanguage(item, language);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {item.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.category}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {formatDate(item.startDate)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.endDate ? formatDate(item.endDate) : "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {formatPrice(item.price)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                            {transformedItem.description}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.location || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.destination?.name} ({item.destination?.city})
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {selectedTable === "transportations" && (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.type")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.from")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.to")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.price")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.duration")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.provider")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("result.destination")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((item: Transportation & { destination: any }) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {item.type}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.from}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.to}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {formatPrice(item.price)}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.duration
                            ? `${Math.floor(item.duration / 60)}${t("label.hours")} ${item.duration % 60}${t("label.minutes")}`
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.provider || "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.destination?.name} ({item.destination?.city})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedTable === "embeddings" && (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.id")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.contentId")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.contentType")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.content")}
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t("db.tableHeader.createdAt")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((item: EmbeddingData) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900 font-mono">
                          {item.id.slice(0, 8)}...
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                          {item.contentId.slice(0, 12)}...
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {item.contentType}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 max-w-md truncate">
                          {item.content}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {!loading && selectedTable && data.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600 mb-4">{t("db.noData")}</p>
            {selectedTable === "embeddings" && (
              <button
                onClick={clearEmbeddings}
                disabled={clearingEmbeddings}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {clearingEmbeddings ? t("db.clearing") : t("db.clearEmbeddings")}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

