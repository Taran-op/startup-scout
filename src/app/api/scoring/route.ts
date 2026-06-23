/**
 * API Route: /api/scoring
 * POST - Re-score all startups in the database
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rescoreStartup } from "@/lib/scoring/engine";

export async function POST() {
  try {
    const startups = await prisma.startup.findMany({
      include: {
        sources: true,
        hiringSignals: true,
      },
    });

    let updated = 0;

    for (const startup of startups) {
      const scoreResult = rescoreStartup({
        name: startup.name,
        website: startup.website,
        description: startup.description,
        founder: startup.founder,
        github: startup.github,
        twitter: startup.twitter,
        linkedin: startup.linkedin,
        teamSize: startup.teamSize,
        foundedYear: startup.foundedYear,
        sources: startup.sources.map((s) => ({
          platform: s.platform,
          signalType: s.signalType,
          confidence: s.confidence,
        })),
        hiringSignals: startup.hiringSignals.map((h) => ({
          platform: h.platform,
          score: h.score,
        })),
      });

      if (scoreResult.score !== startup.score) {
        await prisma.startup.update({
          where: { id: startup.id },
          data: { score: scoreResult.score },
        });
        updated++;
      }
    }

    return NextResponse.json({
      success: true,
      total: startups.length,
      updated,
    });
  } catch (error) {
    console.error("POST /api/scoring error:", error);
    return NextResponse.json(
      { error: "Re-scoring failed" },
      { status: 500 }
    );
  }
}
