// Database types
export type Destination = {
  id: string;
  name: string;
  country: string;
  city: string;
  descriptionEn: string;
  descriptionKr: string;
  descriptionJp: string;
  description?: string; // Computed field based on language
  imageUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Attraction = {
  id: string;
  destinationId: string;
  name: string;
  descriptionEn: string;
  descriptionKr: string;
  descriptionJp: string;
  description?: string; // Computed field based on language
  category: string;
  address?: string | null;
  openingHours?: string | null;
  price?: number | null;
  imageUrl?: string | null;
  rating?: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Event = {
  id: string;
  destinationId: string;
  name: string;
  descriptionEn: string;
  descriptionKr: string;
  descriptionJp: string;
  description?: string; // Computed field based on language
  startDate: Date;
  endDate?: Date | null;
  category: string;
  price?: number | null;
  location?: string | null;
  imageUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Transportation = {
  id: string;
  destinationId: string;
  departureId?: string | null;
  type: string;
  from: string;
  to: string;
  price: number;
  duration?: number | null; // Duration in minutes
  provider?: string | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Embedding = {
  id: string;
  contentId: string;
  contentType: "destination" | "attraction" | "event" | "transportation";
  content: string;
  embedding: string;
  metadata?: string | null;
  createdAt: Date;
};

// Search types
export type SearchQuery = {
  keyword: string;
  filters?: {
    country?: string;
    city?: string;
    category?: string;
    priceRange?: {
      min?: number;
      max?: number;
    };
    dateRange?: {
      start?: Date;
      end?: Date;
    };
  };
  limit?: number;
};

export type SearchResult = {
  type: "destination" | "attraction" | "event" | "transportation";
  id: string;
  score: number;
  data: Destination | Attraction | Event | Transportation;
  relatedData?: {
    destination?: Destination;
    attractions?: Attraction[];
    events?: Event[];
    transportations?: Transportation[];
  };
};

export type SearchResponse = {
  results: SearchResult[];
  total: number;
  query: string;
};

// Workflow types
export type WorkflowQuery = {
  date?: string; // ISO date string
  place?: string; // City or destination name
  preferredEventType?: string; // e.g., "festival", "concert", "exhibition", "fireworks", "cherry_blossom"
  departureCity?: string; // Starting city
};

// Natural language query input
export type NaturalLanguageQuery = {
  query: string; // Natural language query in Korean or English
};

export type WorkflowState = {
  query: WorkflowQuery;
  destinations: Destination[];
  events: Event[];
  transportations: Transportation[];
  attractions: Attraction[];
  recommendations: WorkflowRecommendation[];
};

export type WorkflowRecommendation = {
  destination: Destination;
  events: Event[];
  transportations: Transportation[];
  attractions: Attraction[];
  score: number; // Recommendation score
};

export type WorkflowResponse = {
  recommendations: WorkflowRecommendation[];
  total: number;
  query: WorkflowQuery;
  cached?: boolean; // Whether result was from cache
  similarity?: number; // Similarity score if cached
};

