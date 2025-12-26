import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { transformForLanguage, transformArrayForLanguage } from "@/lib/i18n";
import type { Language } from "@/contexts/LanguageContext";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const table = searchParams.get("table");
    const language: Language = (searchParams.get("language") as Language) || "en";

    // Get counts for all tables
    const counts = {
      destinations: await prisma.destination.count(),
      attractions: await prisma.attraction.count(),
      events: await prisma.event.count(),
      transportations: await prisma.transportation.count(),
      embeddings: await prisma.embedding.count(),
    };

    // If specific table requested, return its data
    if (table) {
      let data;
      const limit = parseInt(searchParams.get("limit") || "100");
      const offset = parseInt(searchParams.get("offset") || "0");

      switch (table) {
        case "destinations":
          const destinationsData = await prisma.destination.findMany({
            take: limit,
            skip: offset,
            orderBy: { createdAt: "desc" },
            include: {
              _count: {
                select: {
                  attractions: true,
                  events: true,
                  transportations: true,
                },
              },
            },
          });
          data = destinationsData.map((item) => transformForLanguage(item, language));
          break;

        case "attractions":
          const attractionsData = await prisma.attraction.findMany({
            take: limit,
            skip: offset,
            orderBy: { createdAt: "desc" },
            include: {
              destination: {
                select: {
                  id: true,
                  name: true,
                  country: true,
                  city: true,
                  descriptionEn: true,
                  descriptionKr: true,
                  descriptionJp: true,
                },
              },
            },
          });
          data = attractionsData.map((item) => ({
            ...transformForLanguage(item, language),
            destination: item.destination ? transformForLanguage(item.destination, language) : null,
          }));
          break;

        case "events":
          const eventsData = await prisma.event.findMany({
            take: limit,
            skip: offset,
            orderBy: { startDate: "desc" },
            include: {
              destination: {
                select: {
                  id: true,
                  name: true,
                  country: true,
                  city: true,
                  descriptionEn: true,
                  descriptionKr: true,
                  descriptionJp: true,
                },
              },
            },
          });
          data = eventsData.map((item) => ({
            ...transformForLanguage(item, language),
            destination: item.destination ? transformForLanguage(item.destination, language) : null,
          }));
          break;

        case "transportations":
          data = await prisma.transportation.findMany({
            take: limit,
            skip: offset,
            orderBy: { createdAt: "desc" },
            include: {
              destination: {
                select: {
                  id: true,
                  name: true,
                  country: true,
                  city: true,
                },
              },
            },
          });
          break;

        case "embeddings":
          data = await prisma.embedding.findMany({
            take: limit,
            skip: offset,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              contentId: true,
              contentType: true,
              content: true,
              metadata: true,
              createdAt: true,
              // Don't include full embedding vector (too large)
            },
          });
          break;

        default:
          return NextResponse.json(
            { error: "Invalid table name" },
            { status: 400 }
          );
      }

      return NextResponse.json({
        table,
        count: counts[table as keyof typeof counts],
        data,
        limit,
        offset,
      });
    }

    // Return counts if no specific table requested
    return NextResponse.json({ counts });
  } catch (error) {
    console.error("DB view error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const table = searchParams.get("table");

    if (table !== "embeddings") {
      return NextResponse.json(
        { error: "Only embeddings table can be cleared" },
        { status: 400 }
      );
    }

    // Delete all embeddings
    const deletedCount = await prisma.embedding.deleteMany();
    
    console.log(`Deleted ${deletedCount.count} embeddings`);

    // Return updated counts
    const counts = {
      destinations: await prisma.destination.count(),
      attractions: await prisma.attraction.count(),
      events: await prisma.event.count(),
      transportations: await prisma.transportation.count(),
      embeddings: await prisma.embedding.count(),
    };

    return NextResponse.json({
      success: true,
      deletedCount: deletedCount.count,
      counts,
    });
  } catch (error) {
    console.error("DB delete error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

