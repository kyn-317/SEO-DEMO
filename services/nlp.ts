import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "langchain/output_parsers";
import { z } from "zod";
import type { WorkflowQuery } from "@/types";

// Define schema for structured output
const QuerySchema = z.object({
  date: z.string().optional().describe("Date in ISO format (YYYY-MM-DD) or season (spring, summer, fall, autumn, winter). Extract from natural language like '4월', '5월', 'April', 'May', '봄', '여름', '가을', '겨울', 'spring', 'summer', etc."),
  place: z.string().optional().describe("City or destination name. Examples: Seoul, Busan, Tokyo, Osaka, etc."),
  preferredEventType: z.string().optional().describe("Event type: festival, concert, exhibition, fireworks, cherry_blossom. Extract from natural language like '벚꽃 축제' -> cherry_blossom, '불꽃놀이' -> fireworks, '축제' -> festival"),
  departureCity: z.string().optional().describe("Starting city for transportation. Examples: Seoul, Busan, etc."),
});

type ParsedQuery = z.infer<typeof QuerySchema>;

// Initialize LLM
const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

// Create prompt template
const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a travel query parser. Extract structured information from natural language travel queries in Korean, English, or Japanese.

Available cities:
- South Korea: Seoul, Busan, Jeju
- Japan: Tokyo, Osaka, Kyoto, Fukuoka, Hokkaido (Sapporo)

IMPORTANT: If the query mentions a country name (e.g., "일본", "Japan", "한국", "South Korea") but no specific city, leave the place field empty. The system will search all cities in that country.

Event types mapping:
- 벚꽃, 벚꽃축제, 사쿠라, 桜, 桜祭り, 花見, cherry blossom, sakura -> cherry_blossom
- 불꽃놀이, 불꽃축제, 花火, fireworks -> fireworks
- 축제, 페스티벌, 祭り, フェスティバル, festival -> festival
- 콘서트, コンサート, concert -> concert
- 전시회, 전시, 展覧会, 展示, exhibition -> exhibition

Transportation queries:
- "서울에서 도쿄로", "Seoul to Tokyo" -> departureCity: "Seoul", place: "Tokyo"
- "교통편", "transportation", "가는 방법" -> Extract departureCity and destination (place)
- If query mentions transportation between cities, extract both departureCity and place

Date extraction:
- "8월 28일", "August 28", "8月28日" -> "YYYY-08-28" (use current year or next year if date has passed)
- "8월", "August", "8月" -> "YYYY-08-01"
- Month to date conversion (use current year or next year if month has passed):
  - 1월, 1月, January -> YYYY-01-01
  - 2월, 2月, February -> YYYY-02-01
  - 3월, 3月, March -> YYYY-03-01
  - 4월, 4月, April -> YYYY-04-01
  - 5월, 5月, May -> YYYY-05-01
  - 6월, 6月, June -> YYYY-06-01
  - 7월, 7月, July -> YYYY-07-01
  - 8월, 8月, August -> YYYY-08-01
  - 9월, 9月, September -> YYYY-09-01
  - 10월, 10月, October -> YYYY-10-01
  - 11월, 11月, November -> YYYY-11-01
  - 12월, 12月, December -> YYYY-12-01

Season extraction (IMPORTANT: use "season:month:year" format):
- 봄, spring -> "season:3:YYYY" (spring: March-May, use current year or next year if March has passed)
- 여름, summer -> "season:6:YYYY" (summer: June-August, use current year or next year if June has passed)
- 가을, autumn, fall -> "season:9:YYYY" (fall: September-November, use current year or next year if September has passed)
- 겨울, winter -> "season:12:YYYY" (winter: December-February, use current year or next year if December has passed)

IMPORTANT: When you detect a season keyword (spring, summer, fall, autumn, winter, 봄, 여름, 가을, 겨울, 春, 夏, 秋, 冬), you MUST use the format "season:month:year" where month is 3, 6, 9, or 12.

Examples:
- "busan spring travel" -> date: "season:3:2025", place: "Busan"
- "tokyo summer festival" -> date: "season:6:2025", place: "Tokyo"
- "seoul winter trip" -> date: "season:12:2025", place: "Seoul"
- "osaka fall events" -> date: "season:9:2025", place: "Osaka"
- "일본의 4월의 벚꽃축제" -> date: "YYYY-04-01", place: (empty - search all Japan cities), preferredEventType: "cherry_blossom"
- "4月に桜祭りが開催される場所" -> date: "YYYY-04-01", place: (empty), preferredEventType: "cherry_blossom"

If only month is mentioned, use the first day of that month in ISO format "YYYY-MM-01".
If season is mentioned, use "season:month:year" format.
If specific date is mentioned, use that date in ISO format "YYYY-MM-DD".
If no date is mentioned, leave date empty.`,
  ],
  [
    "human",
    "Parse the following travel query and extract structured information:\n\n{query}",
  ],
]);

// Create parser
const parser = StructuredOutputParser.fromZodSchema(QuerySchema);

/**
 * Simple pattern-based fallback parser when LLM is unavailable
 */
function parseWithPatternMatching(query: string): WorkflowQuery {
  // Always use server's current time, not AI's judgment
  const serverDate = new Date();
  const serverYear = serverDate.getFullYear();
  const serverMonth = serverDate.getMonth() + 1;
  const serverDay = serverDate.getDate();
  
  const result: WorkflowQuery = {};
  const lowerQuery = query.toLowerCase();
  
  console.log(`[Pattern Matching] Parsing query: "${query}" (Server time: ${serverYear}-${serverMonth}-${serverDay})`);
  
  // Extract season first (seasons have priority over months)
  const seasonMap: Record<string, { month: number; isWinter?: boolean }> = {
    "봄": { month: 3 }, "spring": { month: 3 },
    "여름": { month: 6 }, "summer": { month: 6 },
    "가을": { month: 9 }, "autumn": { month: 9 }, "fall": { month: 9 },
    "겨울": { month: 12, isWinter: true }, "winter": { month: 12, isWinter: true },
    "春": { month: 3 }, "夏": { month: 6 }, "秋": { month: 9 }, "冬": { month: 12, isWinter: true },
  };
  
  let seasonFound = false;
  for (const [season, seasonInfo] of Object.entries(seasonMap)) {
    if (query.includes(season) || lowerQuery.includes(season.toLowerCase())) {
      let year = serverYear;
      const monthNum = seasonInfo.month;
      
      // For winter (December), if December has passed, use next year
      // For other seasons, if the season start month has passed, use next year
      if (seasonInfo.isWinter) {
        // Winter spans Dec (current year) to Feb (next year)
        // If we're past December, use next year's December
        if (serverMonth > monthNum) {
          year = serverYear + 1;
        }
      } else {
        // For spring, summer, fall: if month has passed, use next year
        if (serverMonth > monthNum) {
          year = serverYear + 1;
        }
      }
      
      result.date = `season:${seasonInfo.month}:${year}`;
      console.log(`[Pattern Matching] Parsed season: ${season} -> ${result.date} (month: ${monthNum}, server: ${serverYear}-${serverMonth}, calculated year: ${year})`);
      seasonFound = true;
      break;
    }
  }
  
  // Extract month/date (only if season not found)
  if (!seasonFound) {
    const monthMap: Record<string, number> = {
      "1월": 1, "2월": 2, "3월": 3, "4월": 4, "5월": 5, "6월": 6,
      "7월": 7, "8월": 8, "9월": 9, "10월": 10, "11월": 11, "12월": 12,
      "1月": 1, "2月": 2, "3月": 3, "4月": 4, "5月": 5, "6月": 6,
      "7月": 7, "8月": 8, "9月": 9, "10月": 10, "11月": 11, "12月": 12,
      "january": 1, "february": 2, "march": 3, "april": 4, "may": 5, "june": 6,
      "july": 7, "august": 8, "september": 9, "october": 10, "november": 11, "december": 12,
    };
    
    for (const [month, monthNum] of Object.entries(monthMap)) {
      if (query.includes(month) || lowerQuery.includes(month.toLowerCase())) {
        // Calculate year based on server's current time
        // If month has passed this year, use next year
        let year = serverMonth > monthNum ? serverYear + 1 : serverYear;
        
        // Additional check: if the date would be in the past, use next year
        const testDate = new Date(year, monthNum - 1, 1);
        const today = new Date(serverYear, serverMonth - 1, serverDay);
        today.setHours(0, 0, 0, 0);
        
        if (testDate < today) {
          year = serverYear + 1;
        }
        
        result.date = `${year}-${String(monthNum).padStart(2, "0")}-01`;
        console.log(`[Pattern Matching] Parsed date: ${result.date} (month: ${monthNum}, server: ${serverYear}-${serverMonth}, calculated year: ${year})`);
        break;
      }
    }
  }
  
  // Extract countries (if country is mentioned but no city, leave place empty)
  const countries: Record<string, string> = {
    "일본": "Japan", "japan": "Japan", "日本": "Japan",
    "한국": "South Korea", "korea": "South Korea", "대한민국": "South Korea", "韓国": "South Korea",
  };
  
  // Check if query mentions a country but no specific city
  let countryMentioned = false;
  for (const [key, value] of Object.entries(countries)) {
    if (query.includes(key) || lowerQuery.includes(key.toLowerCase())) {
      countryMentioned = true;
      console.log(`[Pattern Matching] Country mentioned: ${value}, will leave place empty to search all cities`);
      break;
    }
  }
  
  // Extract cities (Korean, English, and Japanese)
  const cities: Record<string, string> = {
    "서울": "Seoul", "seoul": "Seoul",
    "부산": "Busan", "busan": "Busan",
    "제주": "Jeju", "jeju": "Jeju",
    "도쿄": "Tokyo", "tokyo": "Tokyo", "東京": "Tokyo",
    "오사카": "Osaka", "osaka": "Osaka", "大阪": "Osaka",
    "교토": "Kyoto", "kyoto": "Kyoto", "京都": "Kyoto",
    "후쿠오카": "Fukuoka", "fukuoka": "Fukuoka", "福岡": "Fukuoka",
    "홋카이도": "Hokkaido", "hokkaido": "Hokkaido", "삿포로": "Hokkaido", "sapporo": "Hokkaido", "北海道": "Hokkaido", "札幌": "Hokkaido",
  };
  
  // Find departure city and destination using pattern matching
  // Pattern: "서울에서 도쿄로", "Seoul to Tokyo", "서울에서 도쿄로 가는", etc.
  const fromToPatterns = [
    /([가-힣a-zA-Z]+)에서\s+([가-힣a-zA-Z]+)(?:로|에|가는|로\s+가는|로)/i,
    /([가-힣a-zA-Z]+)\s+to\s+([가-힣a-zA-Z]+)/i,
    /from\s+([a-zA-Z]+)\s+to\s+([a-zA-Z]+)/i,
  ];
  
  let foundFromTo = false;
  for (const pattern of fromToPatterns) {
    const match = query.match(pattern);
    if (match && match[1] && match[2]) {
      const fromKey = match[1].trim();
      const toKey = match[2].trim();
      
      console.log("[Pattern Matching] Found pattern match:", { fromKey, toKey });
      
      // Find departure city
      for (const [key, value] of Object.entries(cities)) {
        if (fromKey.includes(key) || key.includes(fromKey) || 
            fromKey.toLowerCase() === key.toLowerCase()) {
          result.departureCity = value;
          console.log("[Pattern Matching] Set departureCity:", value);
          foundFromTo = true;
          break;
        }
      }
      
      // Find destination
      for (const [key, value] of Object.entries(cities)) {
        if (toKey.includes(key) || key.includes(toKey) ||
            toKey.toLowerCase() === key.toLowerCase()) {
          if (result.departureCity !== value) {
            result.place = value;
            console.log("[Pattern Matching] Set place:", value);
            foundFromTo = true;
            break;
          }
        }
      }
      
      if (foundFromTo) break;
    }
  }
  
  // If pattern matching didn't work, try individual city detection
  if (!foundFromTo) {
    // Find departure city (서울에서, Seoul from, etc.)
    for (const [key, value] of Object.entries(cities)) {
      // Check for "서울에서" pattern
      if (query.includes(`${key}에서`) || lowerQuery.includes(`${key.toLowerCase()}에서`) ||
          lowerQuery.includes(`from ${key.toLowerCase()}`)) {
        result.departureCity = value;
        console.log("[Pattern Matching] Found departure city (individual):", value);
        break;
      }
    }
    
    // Find destination (도쿄로, Tokyo, etc.)
    for (const [key, value] of Object.entries(cities)) {
      // Check for "도쿄로" or "도쿄에" pattern
      if (query.includes(`${key}로`) || query.includes(`${key}에`) ||
          lowerQuery.includes(`to ${key.toLowerCase()}`)) {
        // Don't set if it's the same as departure city
        if (result.departureCity !== value) {
          result.place = value;
          console.log("[Pattern Matching] Found place (individual):", value);
          break;
        }
      }
    }
  }
  
  // If still no place found, try to find any city mentioned as destination
  // Look for cities mentioned after "에서" or "from"
  if (!result.place && !countryMentioned) {
    // Try to find "서울에서 도쿄" pattern more flexibly
    for (const [key, value] of Object.entries(cities)) {
      if (result.departureCity && result.departureCity !== value) {
        // Check if this city appears after the departure city
        const departureKey = Object.entries(cities).find(([k, v]) => v === result.departureCity)?.[0];
        if (departureKey) {
          const fromIndex = query.indexOf(departureKey);
          const cityIndex = query.indexOf(key);
          if (cityIndex > fromIndex && fromIndex !== -1) {
            result.place = value;
            console.log("[Pattern Matching] Found place (fallback):", value);
            break;
          }
        }
      } else if (!result.departureCity && query.includes(key)) {
        // If no departure city found, any city could be the destination
        // But prioritize cities mentioned with "로" or "에"
        if (query.includes(`${key}로`) || query.includes(`${key}에`)) {
          result.place = value;
          console.log("[Pattern Matching] Found place (no departure):", value);
          break;
        }
      }
    }
  }
  
  // If country is mentioned but no specific city, leave place empty
  if (countryMentioned && !result.place) {
    console.log("[Pattern Matching] Country mentioned but no city, leaving place empty to search all cities in that country");
  }
  
  // Extract event type
  const eventPatterns: Record<string, string> = {
    "벚꽃": "cherry_blossom", "벚꽃축제": "cherry_blossom", "사쿠라": "cherry_blossom",
    "桜": "cherry_blossom", "桜祭り": "cherry_blossom", "花見": "cherry_blossom", "さくら": "cherry_blossom",
    "cherry blossom": "cherry_blossom", "sakura": "cherry_blossom",
    "불꽃놀이": "fireworks", "불꽃축제": "fireworks", "花火": "fireworks", "fireworks": "fireworks",
    "축제": "festival", "페스티벌": "festival", "祭り": "festival", "フェスティバル": "festival", "festival": "festival",
    "콘서트": "concert", "コンサート": "concert", "concert": "concert",
    "전시회": "exhibition", "전시": "exhibition", "展覧会": "exhibition", "展示": "exhibition", "exhibition": "exhibition",
  };
  
  for (const [key, value] of Object.entries(eventPatterns)) {
    if (query.includes(key) || lowerQuery.includes(key.toLowerCase())) {
      result.preferredEventType = value;
      break;
    }
  }
  
  console.log("[Pattern Matching] Final parsed result:", result);
  return result;
}

/**
 * Parse natural language query into structured WorkflowQuery
 */
export async function parseNaturalLanguageQuery(
  query: string
): Promise<WorkflowQuery> {
  try {
    // Get current year for month conversion
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    // Create chain
    const chain = prompt.pipe(llm).pipe(parser);

    // Parse query
    const result = await chain.invoke({
      query,
    });
    
    // If LLM didn't extract date but query contains season, try to extract it
    if (!result.date) {
      const lowerQuery = query.toLowerCase();
      const seasonMap: Record<string, { month: number; isWinter?: boolean }> = {
        "봄": { month: 3 }, "spring": { month: 3 },
        "여름": { month: 6 }, "summer": { month: 6 },
        "가을": { month: 9 }, "autumn": { month: 9 }, "fall": { month: 9 },
        "겨울": { month: 12, isWinter: true }, "winter": { month: 12, isWinter: true },
        "春": { month: 3 }, "夏": { month: 6 }, "秋": { month: 9 }, "冬": { month: 12, isWinter: true },
      };
      
      for (const [season, seasonInfo] of Object.entries(seasonMap)) {
        const seasonRegex = new RegExp(`\\b${season.toLowerCase()}\\b`, 'i');
        if (seasonRegex.test(query) || lowerQuery.includes(season.toLowerCase())) {
          const serverDate = new Date();
          const serverYear = serverDate.getFullYear();
          const serverMonth = serverDate.getMonth() + 1;
          
          let year = serverYear;
          if (seasonInfo.isWinter) {
            if (serverMonth > seasonInfo.month) {
              year = serverYear + 1;
            }
          } else {
            if (serverMonth > seasonInfo.month) {
              year = serverYear + 1;
            }
          }
          
          result.date = `season:${seasonInfo.month}:${year}`;
          console.log(`[NLP] Extracted season "${season}" from query after LLM parsing: ${result.date}`);
          break;
        }
      }
    }

    // Convert month names or seasons to dates if needed
    // Always use server's current time, not AI's judgment
    let date = result.date;
    if (date) {
      // Get server's current date
      const serverDate = new Date();
      const serverYear = serverDate.getFullYear();
      const serverMonth = serverDate.getMonth() + 1;
      const serverDay = serverDate.getDate();
      
      // Check if it's a season (format: "season:month:year")
      if (date.startsWith("season:")) {
        // Keep season format for workflow to handle
        console.log(`[NLP] Season detected: ${date}`);
      }
      // If date is already in ISO format, validate and adjust if needed
      else if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const parsedDate = new Date(date);
        const today = new Date(serverYear, serverMonth - 1, serverDay);
        today.setHours(0, 0, 0, 0);
        parsedDate.setHours(0, 0, 0, 0);
        
        if (parsedDate < today) {
          // Date is in the past, adjust to next year based on server time
          const nextYear = parsedDate.getFullYear() + 1;
          const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
          const day = String(parsedDate.getDate()).padStart(2, "0");
          date = `${nextYear}-${month}-${day}`;
          console.log(`[NLP] Adjusted past date (${date}) to future based on server time: ${date}`);
        } else if (parsedDate.getFullYear() < serverYear) {
          // Year is in the past, adjust to current or next year
          const month = parsedDate.getMonth() + 1;
          let year = serverYear;
          if (month < serverMonth || (month === serverMonth && parsedDate.getDate() < serverDay)) {
            year = serverYear + 1;
          }
          const monthStr = String(month).padStart(2, "0");
          const dayStr = String(parsedDate.getDate()).padStart(2, "0");
          date = `${year}-${monthStr}-${dayStr}`;
          console.log(`[NLP] Adjusted date year based on server time: ${date}`);
        }
      } else {
        // Try to parse month names - always use server time
        const monthMap: Record<string, number> = {
          "1월": 1, "2월": 2, "3월": 3, "4월": 4, "5월": 5, "6월": 6,
          "7월": 7, "8월": 8, "9월": 9, "10월": 10, "11월": 11, "12월": 12,
          "1月": 1, "2月": 2, "3月": 3, "4月": 4, "5月": 5, "6月": 6,
          "7月": 7, "8月": 8, "9月": 9, "10月": 10, "11月": 11, "12月": 12,
          "january": 1, "february": 2, "march": 3, "april": 4, "may": 5, "june": 6,
          "july": 7, "august": 8, "september": 9, "october": 10, "november": 11, "december": 12,
        };

        const lowerDate = date.toLowerCase().trim();
        
        // Check for seasons first - be more aggressive in matching
        const seasonMap: Record<string, { month: number; isWinter?: boolean }> = {
          "봄": { month: 3 }, "spring": { month: 3 },
          "여름": { month: 6 }, "summer": { month: 6 },
          "가을": { month: 9 }, "autumn": { month: 9 }, "fall": { month: 9 },
          "겨울": { month: 12, isWinter: true }, "winter": { month: 12, isWinter: true },
          "春": { month: 3 }, "夏": { month: 6 }, "秋": { month: 9 }, "冬": { month: 12, isWinter: true },
        };
        
        let seasonFound = false;
        for (const [season, seasonInfo] of Object.entries(seasonMap)) {
          const seasonLower = season.toLowerCase();
          // More flexible matching: check if date contains season keyword or if date equals season
          // Also check for partial matches (e.g., "spring" in "spring travel")
          if (lowerDate === seasonLower || 
              lowerDate.includes(seasonLower) || 
              lowerDate.startsWith(seasonLower) || 
              lowerDate.endsWith(seasonLower) ||
              new RegExp(`\\b${seasonLower}\\b`).test(lowerDate)) {
            let year = serverYear;
            const monthNum = seasonInfo.month;
            
            if (seasonInfo.isWinter) {
              // Winter: if December has passed, use next year
              if (serverMonth > monthNum) {
                year = serverYear + 1;
              }
            } else {
              // Spring, Summer, Fall: if season start month has passed, use next year
              if (serverMonth > monthNum) {
                year = serverYear + 1;
              }
            }
            
            date = `season:${monthNum}:${year}`;
            console.log(`[NLP] Parsed season from LLM output: original "${result.date}" contains "${season}" -> ${date}`);
            seasonFound = true;
            break;
          }
        }
        
        // If not a season, try month names
        if (!seasonFound) {
          for (const [month, monthNum] of Object.entries(monthMap)) {
            if (lowerDate.includes(month)) {
              // Calculate year based on server's current time
              // If month has passed this year, use next year
              let year = serverMonth > monthNum ? serverYear + 1 : serverYear;
              
              // Additional check: if the date would be in the past, use next year
              const testDate = new Date(year, monthNum - 1, 1);
              const today = new Date(serverYear, serverMonth - 1, serverDay);
              today.setHours(0, 0, 0, 0);
              
              if (testDate < today) {
                year = serverYear + 1;
              }
              
              date = `${year}-${String(monthNum).padStart(2, "0")}-01`;
              console.log(`[NLP] Parsed date from month name using server time (${serverYear}-${serverMonth}): ${date}`);
              break;
            }
          }
        }
      }
    }

    // Normalize event type
    let preferredEventType = result.preferredEventType;
    if (preferredEventType) {
      const eventTypeMap: Record<string, string> = {
        "벚꽃": "cherry_blossom",
        "벚꽃축제": "cherry_blossom",
        "사쿠라": "cherry_blossom",
        "桜": "cherry_blossom",
        "桜祭り": "cherry_blossom",
        "花見": "cherry_blossom",
        "さくら": "cherry_blossom",
        "cherry blossom": "cherry_blossom",
        "sakura": "cherry_blossom",
        "불꽃놀이": "fireworks",
        "불꽃축제": "fireworks",
        "花火": "fireworks",
        "fireworks": "fireworks",
        "축제": "festival",
        "페스티벌": "festival",
        "祭り": "festival",
        "フェスティバル": "festival",
        "festival": "festival",
        "콘서트": "concert",
        "コンサート": "concert",
        "concert": "concert",
        "전시회": "exhibition",
        "전시": "exhibition",
        "展覧会": "exhibition",
        "展示": "exhibition",
        "exhibition": "exhibition",
      };

      const lowerType = preferredEventType.toLowerCase();
      for (const [key, value] of Object.entries(eventTypeMap)) {
        if (lowerType.includes(key.toLowerCase())) {
          preferredEventType = value;
          break;
        }
      }
    }

    // Check if place is a country name (not a city) - if so, leave it empty to search all cities
    const countries: Record<string, string> = {
      "일본": "Japan", "japan": "Japan", "日本": "Japan",
      "한국": "South Korea", "korea": "South Korea", "대한민국": "South Korea", "韓国": "South Korea",
    };
    
    let finalPlace = result.place;
    if (finalPlace) {
      const placeLower = finalPlace.toLowerCase();
      for (const [countryKey, countryValue] of Object.entries(countries)) {
        if (placeLower === countryValue.toLowerCase() || placeLower === countryKey.toLowerCase()) {
          console.log(`[NLP] Place "${finalPlace}" is a country, leaving empty to search all cities`);
          finalPlace = undefined;
          break;
        }
      }
    }

    return {
      date: date || undefined,
      place: finalPlace || undefined,
      preferredEventType: preferredEventType || undefined,
      departureCity: result.departureCity || undefined,
    };
  } catch (error) {
    console.error("NLP parsing error:", error);
    console.log("Falling back to pattern matching parser...");
    // Fallback: use pattern matching parser
    try {
      return parseWithPatternMatching(query);
    } catch (fallbackError) {
      console.error("Pattern matching parser error:", fallbackError);
      // Last resort: return empty query
      return {};
    }
  }
}

/**
 * Check if input is natural language (not structured JSON)
 */
export function isNaturalLanguage(input: string): boolean {
  // Check if it looks like JSON
  try {
    JSON.parse(input);
    return false;
  } catch {
    // Not JSON, likely natural language
    return true;
  }
}

