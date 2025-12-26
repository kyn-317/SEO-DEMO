import { OpenAIEmbeddings } from "@langchain/openai";
import { prisma } from "@/lib/prisma";

// Initialize OpenAI embeddings
const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.OPENAI_API_KEY,
  modelName: "text-embedding-3-small",
});

/**
 * Generate embedding for text content
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const result = await embeddings.embedQuery(text);
  return result;
}

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Save embedding to database
 */
export async function saveEmbedding(
  contentId: string,
  contentType: "destination" | "attraction" | "event" | "transportation",
  content: string,
  metadata?: Record<string, any>
) {
  const embedding = await generateEmbedding(content);
  const embeddingJson = JSON.stringify(embedding);

  await prisma.embedding.upsert({
    where: {
      contentId_contentType: {
        contentId,
        contentType,
      },
    },
    create: {
      contentId,
      contentType,
      content,
      embedding: embeddingJson,
      metadata: metadata ? JSON.stringify(metadata) : null,
    },
    update: {
      content,
      embedding: embeddingJson,
      metadata: metadata ? JSON.stringify(metadata) : null,
    },
  });
}

/**
 * Search similar content using vector similarity
 */
export async function searchSimilarContent(
  query: string,
  contentType?: "destination" | "attraction" | "event" | "transportation",
  limit: number = 10
) {
  // Generate embedding for query
  const queryEmbedding = await generateEmbedding(query);

  // Get all embeddings from database
  const allEmbeddings = await prisma.embedding.findMany({
    where: contentType ? { contentType } : undefined,
  });

  // Calculate similarities
  const similarities = allEmbeddings
    .map((item) => {
      const embedding = JSON.parse(item.embedding) as number[];
      const similarity = cosineSimilarity(queryEmbedding, embedding);
      return {
        ...item,
        similarity,
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);

  return similarities;
}

/**
 * Save query-result cache to embedding table
 * contentType: "query_cache"
 * contentId: unique query hash
 * content: original natural language query
 * metadata: JSON string of WorkflowResponse
 */
export async function saveQueryCache(
  naturalLanguageQuery: string,
  structuredQuery: any,
  result: any
): Promise<void> {
  try {
    // Create unique ID from query
    const queryHash = Buffer.from(naturalLanguageQuery).toString("base64").slice(0, 50);
    
    const metadata = {
      structuredQuery,
      result,
      timestamp: new Date().toISOString(),
    };

    await saveEmbedding(
      queryHash,
      "query_cache" as any,
      naturalLanguageQuery,
      metadata
    );
  } catch (error) {
    console.warn("Failed to save query cache:", error);
    // Don't throw - caching is optional
  }
}

/**
 * Search for similar cached queries
 * Returns cached result if similarity is above threshold
 */
export async function searchCachedQuery(
  naturalLanguageQuery: string,
  similarityThreshold: number = 0.85
): Promise<{ result: any; similarity: number } | null> {
  try {
    // Generate embedding for query
    const queryEmbedding = await generateEmbedding(naturalLanguageQuery);

    // Get all query cache embeddings
    const cachedQueries = await prisma.embedding.findMany({
      where: { contentType: "query_cache" },
    });

    if (cachedQueries.length === 0) {
      return null;
    }

    // Calculate similarities
    const similarities = cachedQueries
      .map((item) => {
        const embedding = JSON.parse(item.embedding) as number[];
        const similarity = cosineSimilarity(queryEmbedding, embedding);
        return {
          ...item,
          similarity,
        };
      })
      .sort((a, b) => b.similarity - a.similarity);

    // Check if highest similarity meets threshold
    const bestMatch = similarities[0];
    if (bestMatch && bestMatch.similarity >= similarityThreshold) {
      // Parse cached result from metadata
      const metadata = bestMatch.metadata ? JSON.parse(bestMatch.metadata) : null;
      if (metadata && metadata.result) {
        return {
          result: metadata.result,
          similarity: bestMatch.similarity,
        };
      }
    }

    return null;
  } catch (error) {
    console.warn("Failed to search cached query:", error);
    return null;
  }
}

