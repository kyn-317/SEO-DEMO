import { prisma } from "@/lib/prisma";
import { searchSimilarContent } from "./embedding";
import type { SearchQuery, SearchResult, SearchResponse } from "@/types";

/**
 * Main search function using RAG
 */
export async function searchTravelData(
  query: SearchQuery
): Promise<SearchResponse> {
  const { keyword, filters, limit = 10 } = query;

  // Step 1: Vector similarity search
  const similarEmbeddings = await searchSimilarContent(keyword, undefined, limit * 2);

  // Step 2: Fetch actual data based on embeddings
  const results: SearchResult[] = [];

  for (const embedding of similarEmbeddings) {
    let data: any = null;
    let relatedData: any = {};

    switch (embedding.contentType) {
      case "destination":
        data = await prisma.destination.findUnique({
          where: { id: embedding.contentId },
          include: {
            attractions: true,
            events: true,
            transportations: true,
          },
        });
        if (data) {
          relatedData = {
            attractions: data.attractions,
            events: data.events,
            transportations: data.transportations,
          };
        }
        break;

      case "attraction":
        data = await prisma.attraction.findUnique({
          where: { id: embedding.contentId },
        });
        if (data) {
          const destination = await prisma.destination.findUnique({
            where: { id: data.destinationId },
          });
          relatedData.destination = destination;
        }
        break;

      case "event":
        data = await prisma.event.findUnique({
          where: { id: embedding.contentId },
        });
        if (data) {
          const destination = await prisma.destination.findUnique({
            where: { id: data.destinationId },
          });
          relatedData.destination = destination;
        }
        break;

      case "transportation":
        data = await prisma.transportation.findUnique({
          where: { id: embedding.contentId },
        });
        if (data) {
          const destination = await prisma.destination.findUnique({
            where: { id: data.destinationId },
          });
          relatedData.destination = destination;
        }
        break;
    }

    if (data) {
      // Apply filters if provided
      if (filters) {
        if (filters.country && data.country !== filters.country) continue;
        if (filters.city && data.city !== filters.city) continue;
        if (filters.category && data.category !== filters.category) continue;
        if (filters.priceRange) {
          const price = data.price || 0;
          if (filters.priceRange.min && price < filters.priceRange.min) continue;
          if (filters.priceRange.max && price > filters.priceRange.max) continue;
        }
        if (filters.dateRange && data.startDate) {
          const startDate = new Date(data.startDate);
          if (filters.dateRange.start && startDate < filters.dateRange.start) continue;
          if (filters.dateRange.end && startDate > filters.dateRange.end) continue;
        }
      }

      results.push({
        type: embedding.contentType,
        id: embedding.contentId,
        score: embedding.similarity,
        data,
        relatedData,
      });
    }

    if (results.length >= limit) break;
  }

  return {
    results,
    total: results.length,
    query: keyword,
  };
}

/**
 * Get detailed information for a specific item
 */
export async function getItemDetails(
  type: "destination" | "attraction" | "event" | "transportation",
  id: string
) {
  switch (type) {
    case "destination":
      return await prisma.destination.findUnique({
        where: { id },
        include: {
          attractions: true,
          events: true,
          transportations: true,
        },
      });

    case "attraction":
      const attraction = await prisma.attraction.findUnique({
        where: { id },
      });
      if (attraction) {
        const destination = await prisma.destination.findUnique({
          where: { id: attraction.destinationId },
        });
        return { ...attraction, destination };
      }
      return null;

    case "event":
      const event = await prisma.event.findUnique({
        where: { id },
      });
      if (event) {
        const destination = await prisma.destination.findUnique({
          where: { id: event.destinationId },
        });
        return { ...event, destination };
      }
      return null;

    case "transportation":
      const transportation = await prisma.transportation.findUnique({
        where: { id },
      });
      if (transportation) {
        const destination = await prisma.destination.findUnique({
          where: { id: transportation.destinationId },
        });
        return { ...transportation, destination };
      }
      return null;
  }
}

