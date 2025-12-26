import { StateGraph, END, START, Annotation } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "langchain/output_parsers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { searchSimilarContent } from "./embedding";
import type {
  WorkflowQuery,
  WorkflowState,
  WorkflowRecommendation,
  WorkflowResponse,
  Destination,
  Event,
  Transportation,
  Attraction,
} from "@/types";

/**
 * Generate dummy data based on DB schema
 */
function generateDummyDestinations(): Destination[] {
  const cities = [
    { name: "Seoul", country: "South Korea", city: "Seoul" },
    { name: "Busan", country: "South Korea", city: "Busan" },
    { name: "Jeju", country: "South Korea", city: "Jeju" },
    { name: "Tokyo", country: "Japan", city: "Tokyo" },
    { name: "Osaka", country: "Japan", city: "Osaka" },
    { name: "Kyoto", country: "Japan", city: "Kyoto" },
    { name: "Fukuoka", country: "Japan", city: "Fukuoka" },
    { name: "Hokkaido", country: "Japan", city: "Sapporo" },
  ];

  const baseDescription = (country: string) => `Beautiful destination in ${country}, known for its rich culture and attractions.`;
  
  return cities.map((city, index) => ({
    id: `dest-${index + 1}`,
    name: city.name,
    country: city.country,
    city: city.city,
    descriptionEn: baseDescription(city.country),
    descriptionKr: `${city.country}의 아름다운 여행지로, 풍부한 문화와 명소로 유명합니다.`,
    descriptionJp: `${city.country}の美しい旅行先で、豊かな文化と名所で知られています。`,
    imageUrl: `https://example.com/images/${city.name.toLowerCase()}.jpg`,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
}

function generateDummyEvents(destinationId: string, eventType?: string): Event[] {
  const eventTypes = eventType
    ? [eventType]
    : ["festival", "concert", "exhibition", "fireworks", "cherry_blossom"];

  const eventNames: Record<string, string[]> = {
    festival: ["Spring Festival", "Summer Festival", "Cultural Festival"],
    concert: ["Music Concert", "Jazz Night", "Classical Performance"],
    exhibition: ["Art Exhibition", "History Museum", "Science Center"],
    fireworks: ["Fireworks Festival", "Summer Fireworks", "New Year Fireworks"],
    cherry_blossom: ["Cherry Blossom Festival", "Sakura Viewing", "Hanami Festival"],
  };

  const events: Event[] = [];
  const selectedTypes = eventType
    ? eventTypes
    : Object.keys(eventNames).slice(0, 2);

  selectedTypes.forEach((type, index) => {
    const names = eventNames[type] || ["Event"];
    names.forEach((name, nameIndex) => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + index * 7 + nameIndex * 2);

      const baseEventDesc = `Join us for the amazing ${name} event.`;
      events.push({
        id: `event-${destinationId}-${type}-${nameIndex}`,
        destinationId,
        name: `${name} in ${destinationId}`,
        descriptionEn: baseEventDesc,
        descriptionKr: `멋진 ${name} 이벤트에 참여하세요.`,
        descriptionJp: `素晴らしい${name}イベントにご参加ください。`,
        startDate,
        endDate: new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000),
        category: type,
        price: Math.floor(Math.random() * 100) + 10,
        location: "Main Square",
        imageUrl: `https://example.com/images/events/${type}.jpg`,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });
  });

  return events;
}

function generateDummyTransportations(
  from: string,
  to: string,
  destinationId: string
): Transportation[] {
  const types = ["flight", "train", "bus", "car_rental"];
  const providers: Record<string, string[]> = {
    flight: ["Korean Air", "Asiana Airlines", "Japan Airlines"],
    train: ["KTX", "Shinkansen", "Express Train"],
    bus: ["Express Bus", "Intercity Bus", "Tour Bus"],
    car_rental: ["Hertz", "Avis", "Local Rental"],
  };

  return types.map((type, index) => ({
    id: `trans-${from}-${to}-${type}`,
    destinationId,
    departureId: null,
    type,
    from,
    to,
    price: type === "flight" ? 200 + index * 50 : type === "train" ? 80 + index * 20 : 30 + index * 10,
    duration: type === "flight" ? 120 + index * 30 : type === "train" ? 180 + index * 60 : 240 + index * 60,
    provider: providers[type]?.[index % providers[type].length] || "Provider",
    description: `${type} from ${from} to ${to}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
}

function generateDummyAttractions(destinationId: string): Attraction[] {
  const categories = ["landmark", "museum", "park", "beach", "temple"];
  const names: Record<string, string[]> = {
    landmark: ["Famous Tower", "Historic Bridge", "Iconic Building"],
    museum: ["Art Museum", "History Museum", "Science Museum"],
    park: ["Central Park", "Botanical Garden", "National Park"],
    beach: ["Beautiful Beach", "Sandy Shore", "Coastal Area"],
    temple: ["Ancient Temple", "Historic Shrine", "Cultural Site"],
  };

  const attractions: Attraction[] = [];
  categories.forEach((category, index) => {
    const categoryNames = names[category] || ["Attraction"];
    categoryNames.forEach((name, nameIndex) => {
      const baseAttrDesc = `Visit the amazing ${name} in this destination.`;
      attractions.push({
        id: `attr-${destinationId}-${category}-${nameIndex}`,
        destinationId,
        name: `${name} in ${destinationId}`,
        descriptionEn: baseAttrDesc,
        descriptionKr: `이 여행지의 멋진 ${name}을 방문하세요.`,
        descriptionJp: `この旅行先の素晴らしい${name}を訪れてください。`,
        category,
        address: `${category} Street ${nameIndex + 1}`,
        openingHours: "09:00 - 18:00",
        price: category === "park" ? 0 : Math.floor(Math.random() * 50) + 5,
        imageUrl: `https://example.com/images/attractions/${category}.jpg`,
        rating: 4.0 + Math.random() * 1.0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });
  });

  return attractions;
}

/**
 * Define state schema using Annotation
 */
const WorkflowStateAnnotation = Annotation.Root({
  naturalLanguageQuery: Annotation<string>({
    reducer: (x: string, y: string) => y || x,
    default: () => "",
  }),
  query: Annotation<WorkflowQuery>({
    reducer: (x: WorkflowQuery, y: WorkflowQuery) => y || x,
    default: () => ({} as WorkflowQuery),
  }),
  destinations: Annotation<Destination[]>({
    reducer: (x: Destination[], y: Destination[]) => y || x,
    default: () => [],
  }),
  events: Annotation<Event[]>({
    reducer: (x: Event[], y: Event[]) => y || x,
    default: () => [],
  }),
  transportations: Annotation<Transportation[]>({
    reducer: (x: Transportation[], y: Transportation[]) => y || x,
    default: () => [],
  }),
  attractions: Annotation<Attraction[]>({
    reducer: (x: Attraction[], y: Attraction[]) => y || x,
    default: () => [],
  }),
  recommendations: Annotation<WorkflowRecommendation[]>({
    reducer: (x: WorkflowRecommendation[], y: WorkflowRecommendation[]) => y || x,
    default: () => [],
  }),
});

type WorkflowStateType = typeof WorkflowStateAnnotation.State;

/**
 * Check if embeddings exist in database
 */
async function hasEmbeddings(): Promise<boolean> {
  try {
    const count = await prisma.embedding.count();
    return count > 0;
  } catch (error) {
    console.warn("Error checking embeddings:", error);
    return false;
  }
}

/**
 * Build search query from WorkflowQuery
 */
function buildSearchQuery(query: WorkflowQuery): string {
  const parts: string[] = [];
  
  if (query.place) {
    parts.push(query.place);
  }
  
  if (query.preferredEventType) {
    // Convert standard type back to natural language for better search
    const eventTypeMap: Record<string, string> = {
      cherry_blossom: "cherry blossom sakura 벚꽃",
      fireworks: "fireworks 불꽃놀이",
      festival: "festival 축제",
      concert: "concert 콘서트",
      exhibition: "exhibition 전시회",
    };
    parts.push(eventTypeMap[query.preferredEventType] || query.preferredEventType);
  }
  
  if (query.date) {
    // Check if it's a season format
    if (query.date.startsWith("season:")) {
      const [, monthStr] = query.date.split(":");
      const seasonMonth = parseInt(monthStr);
      const seasonNames: Record<number, string> = {
        3: "spring 봄",
        6: "summer 여름",
        9: "fall autumn 가을",
        12: "winter 겨울",
      };
      parts.push(seasonNames[seasonMonth] || "season");
    } else {
      const date = new Date(query.date);
      const month = date.toLocaleString("en-US", { month: "long" });
      parts.push(month);
    }
  }
  
  return parts.join(" ") || "travel destination";
}

/**
 * Query destinations from DB based on query
 */
async function queryDestinationsFromDB(query: WorkflowQuery): Promise<Destination[]> {
  try {
    const where: any = {};
    
    if (query.place) {
      // More precise matching: try exact match first, then contains
      const placeLower = query.place.toLowerCase();
      where.OR = [
        { name: { equals: query.place, mode: "insensitive" } },
        { city: { equals: query.place, mode: "insensitive" } },
        { name: { contains: query.place, mode: "insensitive" } },
        { city: { contains: query.place, mode: "insensitive" } },
      ];
      console.log("[Workflow] Querying destinations for place:", query.place);
    } else {
      console.log("[Workflow] No place specified, querying all destinations");
    }
    
    const dbDestinations = await prisma.destination.findMany({
      where,
      take: 10,
    });
    
    // Additional filtering to ensure place matches (case-insensitive)
    let filteredDestinations = dbDestinations;
    if (query.place) {
      const placeLower = query.place.toLowerCase();
      filteredDestinations = dbDestinations.filter(
        (d) =>
          d.name.toLowerCase() === placeLower ||
          d.city.toLowerCase() === placeLower ||
          d.name.toLowerCase().includes(placeLower) ||
          d.city.toLowerCase().includes(placeLower)
      );
      console.log(`[Workflow] Filtered destinations: ${filteredDestinations.length} out of ${dbDestinations.length} match "${query.place}"`);
    }
    
    return filteredDestinations.map((d) => ({
      ...d,
      imageUrl: d.imageUrl ?? null,
    })) as Destination[];
  } catch (error) {
    console.warn("DB query failed, using empty array:", error);
    return [];
  }
}

/**
 * Query events from DB based on query and destinations
 */
async function queryEventsFromDB(
  query: WorkflowQuery,
  destinationIds: string[]
): Promise<Event[]> {
  try {
    // If destinationIds is empty but we have date and event type,
    // search all events (used when place is not specified)
    const where: any = {};
    
    // Only filter by destination if destinationIds are provided
    if (destinationIds.length > 0) {
      where.destinationId = { in: destinationIds };
    }
    
    // Filter by event type (category)
    if (query.preferredEventType) {
      where.category = query.preferredEventType;
    }
    
    // Filter by date if provided (handle both single date and season ranges)
    if (query.date) {
      // Check if it's a season (format: "season:month:year")
      if (query.date.startsWith("season:")) {
        const [, monthStr, yearStr] = query.date.split(":");
        const seasonMonth = parseInt(monthStr);
        const seasonYear = parseInt(yearStr);
        
        // Define season date ranges
        let startDate: Date;
        let endDate: Date;
        
        if (seasonMonth === 3) {
          // Spring: March 1 - May 31
          startDate = new Date(seasonYear, 2, 1); // March (0-indexed)
          endDate = new Date(seasonYear, 4, 31); // May 31
        } else if (seasonMonth === 6) {
          // Summer: June 1 - August 31
          startDate = new Date(seasonYear, 5, 1); // June
          endDate = new Date(seasonYear, 7, 31); // August 31
        } else if (seasonMonth === 9) {
          // Fall: September 1 - November 30
          startDate = new Date(seasonYear, 8, 1); // September
          endDate = new Date(seasonYear, 10, 30); // November 30
        } else if (seasonMonth === 12) {
          // Winter: December 1 (current year) - February 28/29 (next year)
          startDate = new Date(seasonYear, 11, 1); // December
          endDate = new Date(seasonYear + 1, 1, 28); // February 28 (next year)
        } else {
          // Fallback: treat as single month
          startDate = new Date(seasonYear, seasonMonth - 1, 1);
          endDate = new Date(seasonYear, seasonMonth, 0); // Last day of month
        }
        
        // Events that overlap with the season range
        // Event must start before or during season AND end during or after season start
        where.AND = [
          {
            startDate: { lte: endDate }, // Event starts before or during season
            OR: [
              { endDate: { gte: startDate } }, // Event ends during or after season starts
              { endDate: null }, // Ongoing events
            ],
          },
        ];
        
        console.log(`[Workflow] Filtering events by season: ${query.date} (${startDate.toISOString()} to ${endDate.toISOString()})`);
      } else {
        // Single date
        const queryDate = new Date(query.date);
        where.startDate = { lte: queryDate };
        where.OR = [
          { endDate: { gte: queryDate } },
          { endDate: null },
        ];
      }
    }
    
    const dbEvents = await prisma.event.findMany({
      where,
      take: 50,
    });
    
    let filteredEvents = dbEvents.map((e) => ({
      ...e,
      endDate: e.endDate ?? null,
      price: e.price ?? null,
      location: e.location ?? null,
      imageUrl: e.imageUrl ?? null,
    })) as Event[];
    
    // Additional filtering: if season is specified, ensure events actually overlap with season
    if (query.date && query.date.startsWith("season:")) {
      const [, monthStr, yearStr] = query.date.split(":");
      const seasonMonth = parseInt(monthStr);
      const seasonYear = parseInt(yearStr);
      
      let seasonStart: Date;
      let seasonEnd: Date;
      
      if (seasonMonth === 3) {
        seasonStart = new Date(seasonYear, 2, 1);
        seasonEnd = new Date(seasonYear, 4, 31);
      } else if (seasonMonth === 6) {
        seasonStart = new Date(seasonYear, 5, 1);
        seasonEnd = new Date(seasonYear, 7, 31);
      } else if (seasonMonth === 9) {
        seasonStart = new Date(seasonYear, 8, 1);
        seasonEnd = new Date(seasonYear, 10, 30);
      } else if (seasonMonth === 12) {
        seasonStart = new Date(seasonYear, 11, 1);
        seasonEnd = new Date(seasonYear + 1, 1, 28);
      } else {
        seasonStart = new Date(seasonYear, seasonMonth - 1, 1);
        seasonEnd = new Date(seasonYear, seasonMonth, 0);
      }
      
      // Filter events that actually overlap with the season
      filteredEvents = filteredEvents.filter((event) => {
        const eventStart = new Date(event.startDate);
        const eventEnd = event.endDate ? new Date(event.endDate) : null;
        
        // Event overlaps if:
        // 1. Event starts before or during season AND ends during or after season starts
        // 2. OR event starts during season
        const startsBeforeOrDuringSeason = eventStart <= seasonEnd;
        const endsDuringOrAfterSeasonStart = eventEnd ? eventEnd >= seasonStart : true; // Ongoing events count
        const startsDuringSeason = eventStart >= seasonStart && eventStart <= seasonEnd;
        
        const overlaps = startsBeforeOrDuringSeason && endsDuringOrAfterSeasonStart;
        
        if (!overlaps) {
          console.log(`[Workflow] Filtered out event "${event.name}" (${eventStart.toISOString()} - ${eventEnd?.toISOString() || 'ongoing'}) - does not overlap with season (${seasonStart.toISOString()} to ${seasonEnd.toISOString()})`);
        }
        
        return overlaps;
      });
      
      console.log(`[Workflow] After season filtering: ${filteredEvents.length} events out of ${dbEvents.length}`);
    }
    
    return filteredEvents;
  } catch (error) {
    console.warn("DB query for events failed, using empty array:", error);
    return [];
  }
}

/**
 * Query attractions from DB based on destinations
 */
async function queryAttractionsFromDB(destinationIds: string[]): Promise<Attraction[]> {
  try {
    if (destinationIds.length === 0) return [];
    
    const dbAttractions = await prisma.attraction.findMany({
      where: {
        destinationId: { in: destinationIds },
      },
      take: 50,
    });
    
    return dbAttractions.map((a) => ({
      ...a,
      address: a.address ?? null,
      openingHours: a.openingHours ?? null,
      price: a.price ?? null,
      imageUrl: a.imageUrl ?? null,
      rating: a.rating ?? null,
    })) as Attraction[];
  } catch (error) {
    console.warn("DB query for attractions failed, using empty array:", error);
    return [];
  }
}

/**
 * Query transportations from DB based on destinations and departure city
 */
async function queryTransportationsFromDB(
  destinationIds: string[],
  departureCity?: string
): Promise<Transportation[]> {
  try {
    if (destinationIds.length === 0) return [];
    
    const where: any = {
      destinationId: { in: destinationIds },
    };
    
    if (departureCity) {
      where.from = { contains: departureCity, mode: "insensitive" };
    }
    
    const dbTransportations = await prisma.transportation.findMany({
      where,
      take: 50,
    });
    
    return dbTransportations.map((t) => ({
      ...t,
      departureId: t.departureId ?? null,
      duration: t.duration ?? null,
      provider: t.provider ?? null,
      description: t.description ?? null,
    })) as Transportation[];
  } catch (error) {
    console.warn("DB query for transportations failed, using empty array:", error);
    return [];
  }
}

// Initialize LLM for query parsing
const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

// Define schema for LLM output
const QueryParsingSchema = z.object({
  places: z.array(z.string()).optional().describe("List of destination cities or countries mentioned in the query. Examples: ['Tokyo', 'Osaka'], ['Japan'], ['Seoul', 'Busan']"),
  date: z.string().optional().describe("Date or time period in ISO format (YYYY-MM-DD) or season format (season:month:year). Extract from natural language like '4월', 'April', '봄', 'spring'"),
  eventTypes: z.array(z.string()).optional().describe("List of event types mentioned. Map to: 'cherry_blossom', 'fireworks', 'festival', 'concert', 'exhibition'"),
  departureCity: z.string().optional().describe("Starting city for transportation"),
  arrivalCity: z.string().optional().describe("Destination city for transportation (if different from places)"),
});

type ParsedQueryInfo = z.infer<typeof QueryParsingSchema>;

// Create prompt for LLM query parsing
const queryParsingPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a travel query parser. Extract structured information from natural language travel queries in Korean, English, or Japanese.

Available cities:
- South Korea: Seoul, Busan, Jeju
- Japan: Tokyo, Osaka, Kyoto, Fukuoka, Hokkaido (Sapporo)

Available countries:
- South Korea, Korea, 한국, 韓国
- Japan, 일본, 日本

Event types mapping:
- 벚꽃, 벚꽃축제, 사쿠라, 桜, 桜祭り, 花見, cherry blossom, sakura -> cherry_blossom
- 불꽃놀이, 불꽃축제, 花火, fireworks -> fireworks
- 축제, 페스티벌, 祭り, フェスティバル, festival -> festival
- 콘서트, コンサート, concert -> concert
- 전시회, 전시, 展覧会, 展示, exhibition -> exhibition

Date extraction:
- "4월", "April", "4月" -> "YYYY-04-01" (use current year or next year if month has passed)
- "봄", "spring", "春" -> "season:3:YYYY" (spring: March-May)
- "여름", "summer", "夏" -> "season:6:YYYY" (summer: June-August)
- "가을", "autumn", "fall", "秋" -> "season:9:YYYY" (fall: September-November)
- "겨울", "winter", "冬" -> "season:12:YYYY" (winter: December-February)

IMPORTANT:
- If a country is mentioned (e.g., "일본", "Japan") but no specific city, include the country name in places array
- Extract all relevant information from the query
- If transportation is mentioned, extract both departureCity and arrivalCity`,
  ],
  [
    "human",
    "Parse the following travel query and extract structured information:\n\n{query}",
  ],
]);

const queryParser = StructuredOutputParser.fromZodSchema(QueryParsingSchema);

/**
 * Parse natural language query using LLM and extract information
 */
async function parseNaturalLanguageQueryWithLLM(
  naturalLanguageQuery: string
): Promise<Partial<WorkflowStateType>> {
  try {
    console.log(`[Workflow LLM] Parsing natural language query: "${naturalLanguageQuery}"`);
    
    const chain = queryParsingPrompt.pipe(llm).pipe(queryParser);
    const parsed: ParsedQueryInfo = await chain.invoke({
      query: naturalLanguageQuery,
    });
    
    console.log(`[Workflow LLM] Parsed result:`, JSON.stringify(parsed, null, 2));
    
    // Convert parsed info to WorkflowQuery format
    const query: WorkflowQuery = {};
    
    // Handle date
    if (parsed.date) {
      // Validate and adjust date
      const serverDate = new Date();
      const serverYear = serverDate.getFullYear();
      const serverMonth = serverDate.getMonth() + 1;
      const serverDay = serverDate.getDate();
      
      if (parsed.date.startsWith("season:")) {
        query.date = parsed.date;
      } else {
        const date = new Date(parsed.date);
        if (!isNaN(date.getTime())) {
          const today = new Date(serverYear, serverMonth - 1, serverDay);
          today.setHours(0, 0, 0, 0);
          date.setHours(0, 0, 0, 0);
          
          if (date < today) {
            const nextYear = date.getFullYear() + 1;
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            query.date = `${nextYear}-${month}-${day}`;
          } else {
            query.date = parsed.date;
          }
        }
      }
    }
    
    // Handle places - if country is mentioned, leave place empty to search all cities
    if (parsed.places && parsed.places.length > 0) {
      const countries = ["Japan", "일본", "日本", "South Korea", "Korea", "한국", "韓国"];
      const isCountry = parsed.places.some(p => countries.includes(p));
      
      if (!isCountry) {
        // If specific cities mentioned, use the first one (or could use all)
        query.place = parsed.places[0];
      }
      // If country is mentioned, leave place empty to search all cities in that country
    }
    
    // Handle event types
    if (parsed.eventTypes && parsed.eventTypes.length > 0) {
      query.preferredEventType = parsed.eventTypes[0]; // Use first event type
    }
    
    // Handle transportation
    if (parsed.departureCity) {
      query.departureCity = parsed.departureCity;
    }
    if (parsed.arrivalCity && !query.place) {
      query.place = parsed.arrivalCity;
    }
    
    console.log(`[Workflow LLM] Converted to WorkflowQuery:`, JSON.stringify(query, null, 2));
    
    return {
      naturalLanguageQuery,
      query,
    };
  } catch (error) {
    console.error("[Workflow LLM] Error parsing query:", error);
    // Fallback: return empty query
    return {
      naturalLanguageQuery,
      query: {} as WorkflowQuery,
    };
  }
}

/**
 * Parse and validate user query
 */
async function parseQuery(state: WorkflowStateType): Promise<Partial<WorkflowStateType>> {
  const { naturalLanguageQuery, query } = state;
  
  // If natural language query is provided, use LLM to parse it
  if (naturalLanguageQuery && naturalLanguageQuery.trim()) {
    return await parseNaturalLanguageQueryWithLLM(naturalLanguageQuery);
  }
  
  // Otherwise, validate existing query
  if (query.date) {
    const date = new Date(query.date);
    if (isNaN(date.getTime())) {
      console.warn("Invalid date provided, removing date filter");
      query.date = undefined;
    } else {
      // Get server's current date
      const serverDate = new Date();
      const serverYear = serverDate.getFullYear();
      const serverMonth = serverDate.getMonth() + 1;
      const serverDay = serverDate.getDate();
      
      const today = new Date(serverYear, serverMonth - 1, serverDay);
      today.setHours(0, 0, 0, 0);
      date.setHours(0, 0, 0, 0);
      
      if (date < today) {
        // Date is in the past, adjust to next year based on server time
        const nextYear = date.getFullYear() + 1;
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        query.date = `${nextYear}-${month}-${day}`;
        console.log(`[Workflow] Adjusted past date to future based on server time (${serverYear}-${serverMonth}-${serverDay}): ${query.date}`);
      } else if (date.getFullYear() < serverYear) {
        // Year is in the past, adjust to current or next year
        const month = date.getMonth() + 1;
        let year = serverYear;
        if (month < serverMonth || (month === serverMonth && date.getDate() < serverDay)) {
          year = serverYear + 1;
        }
        const monthStr = String(month).padStart(2, "0");
        const dayStr = String(date.getDate()).padStart(2, "0");
        query.date = `${year}-${monthStr}-${dayStr}`;
        console.log(`[Workflow] Adjusted date year based on server time (${serverYear}-${serverMonth}): ${query.date}`);
      }
    }
  }
  return { query };
}

/**
 * Recommend destinations based on query (Hybrid: Embedding or Dummy)
 */
async function recommendDestinations(state: WorkflowStateType): Promise<Partial<WorkflowStateType>> {
  const { query } = state;
  
  // Check if embeddings exist
  const useEmbeddings = await hasEmbeddings();
  
  let destinations: Destination[] = [];
  
  if (useEmbeddings) {
    try {
      // Use embedding-based search
      const searchQuery = buildSearchQuery(query);
      const similarEmbeddings = await searchSimilarContent(
        searchQuery,
        "destination",
        10
      );
      
      // Fetch actual destination data
      const destinationIds = similarEmbeddings.map((e) => e.contentId);
      const dbDestinations = await prisma.destination.findMany({
        where: {
          id: { in: destinationIds },
        },
      });
      
      // Sort by similarity score and convert to Destination type
      let sortedDestinations: Destination[] = destinationIds
        .map((id) => {
          const dest = dbDestinations.find((d) => d.id === id);
          if (!dest) return null;
          return {
            ...dest,
            imageUrl: dest.imageUrl ?? null,
          } as Destination;
        })
        .filter((d): d is Destination => d !== null);
      
      // Filter by query.place if specified (e.g., only Tokyo when place is "Tokyo")
      if (query.place && sortedDestinations.length > 0) {
        const placeLower = query.place.toLowerCase();
        sortedDestinations = sortedDestinations.filter(
          (d) =>
            d.name.toLowerCase().includes(placeLower) ||
            d.city.toLowerCase().includes(placeLower) ||
            d.country.toLowerCase().includes(placeLower)
        );
        console.log(`[Workflow] Filtered destinations by place "${query.place}": ${sortedDestinations.length} destinations`);
      }
      
      if (sortedDestinations.length > 0) {
        destinations = sortedDestinations;
      } else {
        // If no matching destinations found, try DB query with place filter
        console.log("[Workflow] No matching destinations from embedding search, trying DB query");
        destinations = await queryDestinationsFromDB(query);
      }
    } catch (error) {
      console.warn("Embedding search failed, falling back to DB query:", error);
      // Fallback to DB query
      destinations = await queryDestinationsFromDB(query);
    }
  } else {
    // Query from DB directly (no embeddings available)
    console.log("[Workflow] No embeddings available, querying DB directly");
    destinations = await queryDestinationsFromDB(query);
  }
  
  // Ensure we have at least some destinations even if query.place doesn't match
  if (destinations.length === 0 && query.place) {
    console.log(`[Workflow] No destinations found for "${query.place}", trying broader search`);
    // Try without place filter to get any destinations
    const allDestinations = await prisma.destination.findMany({ take: 5 });
    destinations = allDestinations.map((d) => ({
      ...d,
      imageUrl: d.imageUrl ?? null,
    })) as Destination[];
  }
  
  console.log(`[Workflow] Final destinations count: ${destinations.length}`);
  return { destinations };
}

/**
 * Filter events based on date and event type (Hybrid: Embedding or Dummy)
 * Only include events for destination places, not departure cities
 */
async function filterEvents(state: WorkflowStateType): Promise<Partial<WorkflowStateType>> {
  const { query, destinations } = state;
  const useEmbeddings = await hasEmbeddings();
  
  let events: Event[] = [];
  let updatedDestinations = destinations;
  
  // If no place is specified but date and event type are provided,
  // find all matching events first, then get their destinations
  // This ensures we find all cities with matching events (e.g., both Tokyo and Osaka for April cherry blossom)
  let allMatchingEvents: Event[] = [];
  if (!query.place && query.date && query.preferredEventType) {
    console.log("[Workflow] No place specified, finding destinations from matching events");
    
    // Find all events matching the criteria (without destination filter)
    allMatchingEvents = await queryEventsFromDB(query, []);
    
    if (allMatchingEvents.length > 0) {
      // Get unique destination IDs from matching events
      const eventDestinationIds = [...new Set(allMatchingEvents.map(e => e.destinationId))];
      
      // Fetch those destinations
      const eventDestinations = await prisma.destination.findMany({
        where: { id: { in: eventDestinationIds } },
      });
      
      // Merge with existing destinations (avoid duplicates)
      const existingIds = new Set(destinations.map(d => d.id));
      const newDestinations = eventDestinations
        .filter(d => !existingIds.has(d.id))
        .map((d) => ({
          ...d,
          imageUrl: d.imageUrl ?? null,
        })) as Destination[];
      
      updatedDestinations = [...destinations, ...newDestinations];
      
      console.log(`[Workflow] Found ${allMatchingEvents.length} matching events in ${eventDestinations.length} destinations`);
      console.log(`[Workflow] Updated destinations: ${updatedDestinations.length} (added ${newDestinations.length} from events)`);
    }
  }
  
  // Filter destinations: if query.place is specified, only use destinations matching that place
  // This prevents showing events from departure city (e.g., Seoul) when destination is Tokyo
  let targetDestinations = updatedDestinations;
  if (query.place) {
    const placeLower = query.place.toLowerCase();
    targetDestinations = updatedDestinations.filter(
      (d) =>
        d.name.toLowerCase().includes(placeLower) ||
        d.city.toLowerCase().includes(placeLower) ||
        d.country.toLowerCase().includes(placeLower)
    );
    
    // If no matching destinations found, use all destinations (fallback)
    if (targetDestinations.length === 0) {
      targetDestinations = updatedDestinations;
    }
  }
  
  // If we already found events from event-based search (when place is not specified), use them
  if (allMatchingEvents.length > 0) {
    // Filter by target destinations only (not departure city)
    const destinationIds = targetDestinations.map((d) => d.id);
    events = allMatchingEvents.filter((e) => destinationIds.includes(e.destinationId));
    console.log(`[Workflow] Using ${events.length} events from event-based search (filtered by ${destinationIds.length} destinations)`);
  } else if (useEmbeddings && query.preferredEventType) {
    try {
      // Use embedding-based search for events
      const searchQuery = buildSearchQuery(query);
      const similarEmbeddings = await searchSimilarContent(
        searchQuery,
        "event",
        20
      );
      
      // Fetch actual event data
      const eventIds = similarEmbeddings.map((e) => e.contentId);
      const dbEvents = await prisma.event.findMany({
        where: {
          id: { in: eventIds },
          // Filter by date if provided (handle both single date and season ranges)
          ...(query.date && (() => {
            if (query.date.startsWith("season:")) {
              const [, monthStr, yearStr] = query.date.split(":");
              const seasonMonth = parseInt(monthStr);
              const seasonYear = parseInt(yearStr);
              
              let startDate: Date;
              let endDate: Date;
              
              if (seasonMonth === 3) {
                startDate = new Date(seasonYear, 2, 1);
                endDate = new Date(seasonYear, 4, 31);
              } else if (seasonMonth === 6) {
                startDate = new Date(seasonYear, 5, 1);
                endDate = new Date(seasonYear, 7, 31);
              } else if (seasonMonth === 9) {
                startDate = new Date(seasonYear, 8, 1);
                endDate = new Date(seasonYear, 10, 30);
              } else if (seasonMonth === 12) {
                startDate = new Date(seasonYear, 11, 1);
                endDate = new Date(seasonYear + 1, 1, 28);
              } else {
                startDate = new Date(seasonYear, seasonMonth - 1, 1);
                endDate = new Date(seasonYear, seasonMonth, 0);
              }
              
              return {
                AND: [
                  {
                    OR: [
                      {
                        AND: [
                          { startDate: { lte: endDate } },
                          {
                            OR: [
                              { endDate: { gte: startDate } },
                              { endDate: null },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              };
            } else {
              return {
                startDate: { lte: new Date(query.date) },
                OR: [
                  { endDate: { gte: new Date(query.date) } },
                  { endDate: null },
                ],
              };
            }
          })()),
        },
      });
      
      // Filter by target destinations only (not departure city)
      const destinationIds = targetDestinations.map((d) => d.id);
      events = dbEvents.filter((e) => destinationIds.includes(e.destinationId));
      
      // Additional season filtering if date is a season
      if (query.date && query.date.startsWith("season:")) {
        const [, monthStr, yearStr] = query.date.split(":");
        const seasonMonth = parseInt(monthStr);
        const seasonYear = parseInt(yearStr);
        
        let seasonStart: Date;
        let seasonEnd: Date;
        
        if (seasonMonth === 3) {
          seasonStart = new Date(seasonYear, 2, 1);
          seasonEnd = new Date(seasonYear, 4, 31);
        } else if (seasonMonth === 6) {
          seasonStart = new Date(seasonYear, 5, 1);
          seasonEnd = new Date(seasonYear, 7, 31);
        } else if (seasonMonth === 9) {
          seasonStart = new Date(seasonYear, 8, 1);
          seasonEnd = new Date(seasonYear, 10, 30);
        } else if (seasonMonth === 12) {
          seasonStart = new Date(seasonYear, 11, 1);
          seasonEnd = new Date(seasonYear + 1, 1, 28);
        } else {
          seasonStart = new Date(seasonYear, seasonMonth - 1, 1);
          seasonEnd = new Date(seasonYear, seasonMonth, 0);
        }
        
        const beforeFilter = events.length;
        events = events.filter((event) => {
          const eventStart = new Date(event.startDate);
          const eventEnd = event.endDate ? new Date(event.endDate) : null;
          
          const startsBeforeOrDuringSeason = eventStart <= seasonEnd;
          const endsDuringOrAfterSeasonStart = eventEnd ? eventEnd >= seasonStart : true;
          
          const overlaps = startsBeforeOrDuringSeason && endsDuringOrAfterSeasonStart;
          
          if (!overlaps) {
            console.log(`[Workflow] Filtered out event "${event.name}" from embedding search - does not overlap with season`);
          }
          
          return overlaps;
        });
        
        console.log(`[Workflow] After season filtering (embedding search): ${events.length} events out of ${beforeFilter}`);
      }
      
      // If no events found, try without date filter (but still apply season filter if season was specified)
      if (events.length === 0 && query.date && !query.date.startsWith("season:")) {
        const allDbEvents = await prisma.event.findMany({
          where: {
            id: { in: eventIds },
            destinationId: { in: destinationIds },
          },
        });
        events = allDbEvents;
      }
    } catch (error) {
      console.warn("Embedding search for events failed, falling back to DB query:", error);
      // Fallback to DB query
      const destinationIds = targetDestinations.map((d) => d.id);
      events = await queryEventsFromDB(query, destinationIds);
    }
  } else {
    // Query from DB directly
    const destinationIds = targetDestinations.map((d) => d.id);
    events = await queryEventsFromDB(query, destinationIds);
  }

  // Return events and updated destinations (if destinations were expanded from events)
  if (updatedDestinations.length > destinations.length) {
    return { events, destinations: updatedDestinations };
  }

  return { events };
}

/**
 * Get transportation options (DB query)
 */
async function getTransportations(state: WorkflowStateType): Promise<Partial<WorkflowStateType>> {
  const { query, destinations } = state;
  
  const destinationIds = destinations.map((d) => d.id);
  const transportations = await queryTransportationsFromDB(
    destinationIds,
    query.departureCity
  );

  return { transportations };
}

/**
 * Get attractions for destinations (Hybrid: Embedding or Dummy)
 * Only include attractions for destination places, not departure cities
 */
async function getAttractions(state: WorkflowStateType): Promise<Partial<WorkflowStateType>> {
  const { query, destinations } = state;
  const useEmbeddings = await hasEmbeddings();
  
  let attractions: Attraction[] = [];
  
  // Filter destinations: if query.place is specified, only use destinations matching that place
  // This prevents showing attractions from departure city (e.g., Seoul) when destination is Tokyo
  let targetDestinations = destinations;
  if (query.place) {
    const placeLower = query.place.toLowerCase();
    targetDestinations = destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(placeLower) ||
        d.city.toLowerCase().includes(placeLower) ||
        d.country.toLowerCase().includes(placeLower)
    );
    
    // If no matching destinations found, use all destinations (fallback)
    if (targetDestinations.length === 0) {
      targetDestinations = destinations;
    }
  }
  
  if (useEmbeddings) {
    try {
      // Use embedding-based search for attractions
      const destinationIds = targetDestinations.map((d) => d.id);
      const destinationNames = targetDestinations.map((d) => d.name).join(" ");
      
      const similarEmbeddings = await searchSimilarContent(
        destinationNames,
        "attraction",
        30
      );
      
      // Fetch actual attraction data
      const attractionIds = similarEmbeddings.map((e) => e.contentId);
      const dbAttractions = await prisma.attraction.findMany({
        where: {
          id: { in: attractionIds },
          destinationId: { in: destinationIds },
        },
      });
      
      // Sort by similarity and limit per destination
      const sortedAttractions = destinationIds
        .flatMap((destId) => {
          const destAttractions = dbAttractions.filter((a) => a.destinationId === destId);
          return destAttractions.slice(0, 5); // Max 5 per destination
        });
      
      attractions = sortedAttractions.length > 0 
        ? sortedAttractions 
        : await prisma.attraction.findMany({
            where: { destinationId: { in: destinationIds } },
            take: 15,
          });
    } catch (error) {
      console.warn("Embedding search for attractions failed, falling back to DB query:", error);
      // Fallback to DB query
      const destinationIds = targetDestinations.map((d) => d.id);
      attractions = await queryAttractionsFromDB(destinationIds);
    }
  } else {
    // Query from DB directly
    const destinationIds = targetDestinations.map((d) => d.id);
    attractions = await queryAttractionsFromDB(destinationIds);
  }

  return { attractions };
}

/**
 * Aggregate recommendations
 */
function aggregateRecommendations(state: WorkflowStateType): Partial<WorkflowStateType> {
  const { destinations, events, transportations, attractions } = state;

  const recommendations: WorkflowRecommendation[] = destinations.map((dest) => {
    const destEvents = events.filter((e) => e.destinationId === dest.id);
    const destTransportations = transportations.filter((t) => t.destinationId === dest.id);
    const destAttractions = attractions.filter((a) => a.destinationId === dest.id);

    // Calculate recommendation score
    let score = 0.5; // Base score
    if (destEvents.length > 0) score += 0.2;
    if (destTransportations.length > 0) score += 0.2;
    if (destAttractions.length > 0) score += 0.1;

    return {
      destination: dest,
      events: destEvents,
      transportations: destTransportations,
      attractions: destAttractions,
      score: Math.min(score, 1.0),
    };
  });

  // Sort by score descending
  recommendations.sort((a, b) => b.score - a.score);

  // Filter out recommendations with score <= 0.5 (50%)
  const filteredRecommendations = recommendations.filter((rec) => rec.score > 0.5);

  console.log(`[Workflow] Filtered recommendations: ${filteredRecommendations.length} out of ${recommendations.length} (score > 0.5)`);

  return { recommendations: filteredRecommendations };
}

/**
 * Create workflow graph
 */
function createWorkflowGraph() {
  const workflow = new StateGraph(WorkflowStateAnnotation);

  // Add nodes
  workflow.addNode("parseQuery", parseQuery);
  workflow.addNode("recommendDestinations", recommendDestinations);
  workflow.addNode("filterEvents", filterEvents);
  workflow.addNode("getTransportations", getTransportations);
  workflow.addNode("getAttractions", getAttractions);
  workflow.addNode("aggregateRecommendations", aggregateRecommendations);

  // Define edges - using type assertion to fix TypeScript inference issue
  workflow.addEdge(START as any, "parseQuery" as any);
  workflow.addEdge("parseQuery" as any, "recommendDestinations" as any);
  workflow.addEdge("recommendDestinations" as any, "filterEvents" as any);
  workflow.addEdge("recommendDestinations" as any, "getTransportations" as any);
  workflow.addEdge("recommendDestinations" as any, "getAttractions" as any);
  workflow.addEdge("filterEvents" as any, "aggregateRecommendations" as any);
  workflow.addEdge("getTransportations" as any, "aggregateRecommendations" as any);
  workflow.addEdge("getAttractions" as any, "aggregateRecommendations" as any);
  workflow.addEdge("aggregateRecommendations" as any, END as any);

  return workflow.compile();
}

/**
 * Main workflow function
 * Can accept either a structured WorkflowQuery or a natural language query string
 */
export async function runTravelWorkflow(
  query: WorkflowQuery | string
): Promise<WorkflowResponse> {
  const workflow = createWorkflowGraph();

  // Check if input is a natural language query (string) or structured query (object)
  const isNaturalLanguage = typeof query === "string";
  
  const initialState: Partial<WorkflowStateType> = {
    naturalLanguageQuery: isNaturalLanguage ? query : "",
    query: isNaturalLanguage ? ({} as WorkflowQuery) : query,
    destinations: [],
    events: [],
    transportations: [],
    attractions: [],
    recommendations: [],
  };

  const result = await workflow.invoke(initialState);

  return {
    recommendations: result.recommendations || [],
    total: result.recommendations?.length || 0,
    query: result.query || (isNaturalLanguage ? ({} as WorkflowQuery) : query),
  };
}

