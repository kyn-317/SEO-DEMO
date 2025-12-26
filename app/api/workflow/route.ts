import { NextRequest, NextResponse } from "next/server";
import { runTravelWorkflow } from "@/services/workflow";
import { searchCachedQuery, saveQueryCache } from "@/services/embedding";
import { transformForLanguage, transformArrayForLanguage } from "@/lib/i18n";
import type { WorkflowQuery, WorkflowResponse } from "@/types";
import type { Language } from "@/contexts/LanguageContext";

// Simple check if input is natural language (not structured JSON)
function isNaturalLanguage(input: string): boolean {
  try {
    JSON.parse(input);
    return false;
  } catch {
    return true;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const language: Language = body.language || "en";
    
    let query: WorkflowQuery;
    let naturalLanguageQuery: string | null = null;

    // Check if input is natural language query
    if (body.query && typeof body.query === "string" && isNaturalLanguage(body.query)) {
      const nlQuery = body.query;
      naturalLanguageQuery = nlQuery;
      
      // Step 1: Check for cached query result
      const cachedResult = await searchCachedQuery(nlQuery);
      if (cachedResult) {
        // Only use cache if it has valid recommendations
        const hasValidResults = cachedResult.result?.recommendations && 
                                Array.isArray(cachedResult.result.recommendations) &&
                                cachedResult.result.recommendations.length > 0;
        
        if (hasValidResults) {
          console.log(`Cache hit! Similarity: ${cachedResult.similarity.toFixed(3)}`);
          return NextResponse.json({
            ...cachedResult.result,
            cached: true,
            similarity: cachedResult.similarity,
          }, { status: 200 });
        } else {
          console.log(`Cache hit but empty results, ignoring cache and running workflow`);
        }
      }
      
      // Step 2: Run workflow with natural language query (LLM will parse it)
      console.log("[Workflow API] Running workflow with natural language query:", nlQuery);
      const result = await runTravelWorkflow(nlQuery);
      
      // Extract parsed query from result for caching
      query = result.query;
      
      // Check if result is empty and provide helpful message
      if (result.total === 0 && naturalLanguageQuery) {
        console.warn(`No results found for query: "${naturalLanguageQuery}". Parsed query:`, query);
      }

      // Step 3: Transform descriptions based on language
      const transformedResult = {
        ...result,
        recommendations: result.recommendations.map((rec) => ({
          ...rec,
          destination: transformForLanguage(rec.destination, language),
          events: transformArrayForLanguage(rec.events, language),
          attractions: transformArrayForLanguage(rec.attractions, language),
          transportations: rec.transportations.map((t) => ({
            ...t,
            description: t.description || `${t.from} → ${t.to}`,
          })),
        })),
      };

      // Step 4: Cache the result if it was a natural language query and has valid results
      if (naturalLanguageQuery && result.recommendations && result.recommendations.length > 0) {
        await saveQueryCache(naturalLanguageQuery, query, result);
        console.log("Query result cached");
      } else if (naturalLanguageQuery && result.total === 0) {
        console.log("Skipping cache save for empty results");
      }

      return NextResponse.json({
        ...transformedResult,
        cached: false,
      }, { status: 200 });
    } else if (body.query && typeof body.query === "string") {
      // If query is a JSON string, parse it
      try {
        const parsed = JSON.parse(body.query);
        query = {
          date: parsed.date,
          place: parsed.place,
          preferredEventType: parsed.preferredEventType,
          departureCity: parsed.departureCity,
        };
      } catch {
        // If JSON parsing fails, treat as natural language
        naturalLanguageQuery = body.query;
        if (naturalLanguageQuery) {
          const cachedResult = await searchCachedQuery(naturalLanguageQuery);
          if (cachedResult) {
            const hasValidResults = cachedResult.result?.recommendations && 
                                    Array.isArray(cachedResult.result.recommendations) &&
                                    cachedResult.result.recommendations.length > 0;
            
            if (hasValidResults) {
              return NextResponse.json({
                ...cachedResult.result,
                cached: true,
                similarity: cachedResult.similarity,
              }, { status: 200 });
            } else {
              console.log(`Cache hit but empty results, ignoring cache and running workflow`);
            }
          }
        }
        
        // Run workflow with natural language query
        const result = await runTravelWorkflow(naturalLanguageQuery || body.query);
        query = result.query;
        
        // Transform and return
        const transformedResult = {
          ...result,
          recommendations: result.recommendations.map((rec) => ({
            ...rec,
            destination: transformForLanguage(rec.destination, language),
            events: transformArrayForLanguage(rec.events, language),
            attractions: transformArrayForLanguage(rec.attractions, language),
            transportations: rec.transportations.map((t) => ({
              ...t,
              description: t.description || `${t.from} → ${t.to}`,
            })),
          })),
        };
        
        return NextResponse.json({
          ...transformedResult,
          cached: false,
        }, { status: 200 });
      }
    } else {
      // Structured query (existing format)
      const { date, place, preferredEventType, departureCity } = body;
      query = {
        date,
        place,
        preferredEventType,
        departureCity,
      };
      
      const result = await runTravelWorkflow(query);
      
      // Transform and return
      const transformedResult = {
        ...result,
        recommendations: result.recommendations.map((rec) => ({
          ...rec,
          destination: transformForLanguage(rec.destination, language),
          events: transformArrayForLanguage(rec.events, language),
          attractions: transformArrayForLanguage(rec.attractions, language),
          transportations: rec.transportations.map((t) => ({
            ...t,
            description: t.description || `${t.from} → ${t.to}`,
          })),
        })),
      };
      
      return NextResponse.json({
        ...transformedResult,
        cached: false,
      }, { status: 200 });
    }
  } catch (error) {
    console.error("Workflow error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const queryParam = searchParams.get("query");
    
    let query: WorkflowQuery;
    let naturalLanguageQuery: string | null = null;

    // Check if query parameter contains natural language
    if (queryParam && isNaturalLanguage(queryParam)) {
      naturalLanguageQuery = queryParam;
      
      // Step 1: Check for cached query result
      const cachedResult = await searchCachedQuery(naturalLanguageQuery);
      if (cachedResult) {
        // Only use cache if it has valid recommendations
        const hasValidResults = cachedResult.result?.recommendations && 
                                Array.isArray(cachedResult.result.recommendations) &&
                                cachedResult.result.recommendations.length > 0;
        
        if (hasValidResults) {
          console.log(`Cache hit! Similarity: ${cachedResult.similarity.toFixed(3)}`);
          return NextResponse.json({
            ...cachedResult.result,
            cached: true,
            similarity: cachedResult.similarity,
          }, { status: 200 });
        } else {
          console.log(`Cache hit but empty results, ignoring cache and running workflow`);
        }
      }
      
      // Step 2: Run workflow with natural language query (LLM will parse it)
      const result = await runTravelWorkflow(naturalLanguageQuery);
      query = result.query;
      
      // Step 3: Cache the result if it was a natural language query and has valid results
      if (naturalLanguageQuery && result.recommendations && result.recommendations.length > 0) {
        await saveQueryCache(naturalLanguageQuery, query, result);
        console.log("Query result cached");
      } else if (naturalLanguageQuery && result.total === 0) {
        console.log("Skipping cache save for empty results");
      }

      return NextResponse.json({
        ...result,
        cached: false,
      }, { status: 200 });
    } else {
      // Structured query parameters
      const date = searchParams.get("date");
      const place = searchParams.get("place");
      const preferredEventType = searchParams.get("preferredEventType");
      const departureCity = searchParams.get("departureCity");

      query = {
        date: date || undefined,
        place: place || undefined,
        preferredEventType: preferredEventType || undefined,
        departureCity: departureCity || undefined,
      };
      
      const result = await runTravelWorkflow(query);
      
      return NextResponse.json({
        ...result,
        cached: false,
      }, { status: 200 });
    }
  } catch (error) {
    console.error("Workflow error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

