/**
 * API Route: /api/startups
 * GET  - List all startups (with filtering, sorting, pagination)
 * POST - Manually add a startup
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateScore } from "@/lib/scoring/engine";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const platform = searchParams.get("platform") || "";
    const location = searchParams.get("location") || "";
    const minScore = parseInt(searchParams.get("minScore") || "0");
    const sortBy = searchParams.get("sortBy") || "score";
    const order = searchParams.get("order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { founder: { contains: search, mode: "insensitive" } },
        { hiringSignals: { some: { role: { contains: search, mode: "insensitive" } } } },
        { hiringSignals: { some: { message: { contains: search, mode: "insensitive" } } } },
      ];
    }

    if (location) {
      where.AND = [
        {
          OR: [
            { location: { contains: location, mode: "insensitive" } },
            { hiringSignals: { some: { location: { contains: location, mode: "insensitive" } } } }
          ]
        }
      ];
    }

    if (minScore > 0) {
      where.score = { gte: minScore };
    }

    if (platform) {
      where.sources = {
        some: { platform },
      };
    }

    // Query
    const [startups, total] = await Promise.all([
      prisma.startup.findMany({
        where,
        include: {
          sources: true,
          hiringSignals: {
            orderBy: { date: "desc" },
            take: 5,
          },
        },
        orderBy: {
          [sortBy === "date" ? "createdAt" : "score"]:
            order === "asc" ? "asc" : "desc",
        },
        skip,
        take: limit,
      }),
      prisma.startup.count({ where }),
    ]);

    return NextResponse.json({
      startups,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/startups error:", error);
    return NextResponse.json(
      { error: "Failed to fetch startups" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      website,
      description,
      founder,
      github,
      linkedin,
      twitter,
      teamSize,
      foundedYear,
      location,
    } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    // Calculate initial score
    const scoreResult = calculateScore({
      name,
      website,
      description,
      founder,
      github,
      twitter,
      linkedin,
      teamSize,
      foundedYear,
    });

    const startup = await prisma.startup.create({
      data: {
        name,
        website,
        description,
        founder,
        github,
        linkedin,
        twitter,
        teamSize,
        foundedYear,
        location,
        score: scoreResult.score,
        sources: {
          create: {
            platform: "manual",
            url: website || `manual://${name}`,
            signalType: "hiring_post",
            confidence: 0.5,
          },
        },
      },
      include: {
        sources: true,
        hiringSignals: true,
      },
    });

    return NextResponse.json({ startup }, { status: 201 });
  } catch (error) {
    console.error("POST /api/startups error:", error);
    return NextResponse.json(
      { error: "Failed to create startup" },
      { status: 500 }
    );
  }
}
