import { NextRequest, NextResponse } from "next/server";
import { searchTravelData } from "@/services/search";
import { transformForLanguage } from "@/lib/i18n";
import type { SearchQuery } from "@/types";
import type { Language } from "@/contexts/LanguageContext";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keyword, filters, limit, language = "en" } = body;

    if (!keyword || typeof keyword !== "string") {
      return NextResponse.json(
        { error: "Keyword is required" },
        { status: 400 }
      );
    }

    const query: SearchQuery = {
      keyword,
      filters,
      limit: limit || 10,
    };

    const results = await searchTravelData(query);

    // Transform descriptions based on language
    const transformedResults = {
      ...results,
      results: results.results.map((result) => ({
        ...result,
        data: transformForLanguage(result.data, language as Language),
        relatedData: result.relatedData?.destination
          ? {
              ...result.relatedData,
              destination: transformForLanguage(result.relatedData.destination, language as Language),
            }
          : result.relatedData,
      })),
    };

    return NextResponse.json(transformedResults);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const keyword = searchParams.get("keyword");
    const limit = searchParams.get("limit");

    if (!keyword) {
      return NextResponse.json(
        { error: "Keyword is required" },
        { status: 400 }
      );
    }

    const query: SearchQuery = {
      keyword,
      limit: limit ? parseInt(limit) : 10,
    };

    const results = await searchTravelData(query);

    return NextResponse.json(results);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

