import type { Language } from "@/contexts/LanguageContext";

/**
 * Get description based on language
 */
export function getDescription(
  item: {
    descriptionEn?: string | null;
    descriptionKr?: string | null;
    descriptionJp?: string | null;
    description?: string; // Fallback for old data
  },
  language: Language = "en"
): string {
  // Try to get language-specific description
  switch (language) {
    case "kr":
      return item.descriptionKr || item.description || "";
    case "jp":
      return item.descriptionJp || item.description || "";
    case "en":
    default:
      return item.descriptionEn || item.description || "";
  }
}

/**
 * Transform database result to include language-specific description
 */
export function transformForLanguage<T extends { descriptionEn?: string | null; descriptionKr?: string | null; descriptionJp?: string | null; description?: string | null }>(
  item: T,
  language: Language = "en"
): T & { description: string } {
  return {
    ...item,
    description: getDescription(item, language),
  };
}

/**
 * Transform array of items
 */
export function transformArrayForLanguage<T extends { descriptionEn?: string | null; descriptionKr?: string | null; descriptionJp?: string | null; description?: string | null }>(
  items: T[],
  language: Language = "en"
): (T & { description: string })[] {
  return items.map((item) => transformForLanguage(item, language));
}

