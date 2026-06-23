/**
 * API Route: /api/collect
 * POST - Trigger data collection from all sources
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runAllCollectors } from "@/lib/collectors";
import { CollectorConfig } from "@/lib/collectors/types";
import { calculateScore } from "@/lib/scoring/engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));

    const config: CollectorConfig = {
      searchTerms: body.searchTerms || ["frontend developer", "react", "hiring"],
      location: body.location || "India",
      remote: body.remote ?? true,
      maxResults: body.maxResults || 15,
    };

    // Run all collectors
    const { results, stats } = await runAllCollectors(config);

    let newCount = 0;
    let updatedCount = 0;

    // Upsert results into database
    for (const result of results) {
      const { startup, sources, hiringSignals } = result;

      // Check if startup already exists
      const existing = await prisma.startup.findFirst({
        where: {
          name: {
            equals: startup.name,
            mode: "insensitive",
          },
        },
        include: {
          sources: true,
          hiringSignals: true,
        },
      });

      if (existing) {
        // Update existing startup with new data
        await prisma.startup.update({
          where: { id: existing.id },
          data: {
            website: startup.website || existing.website,
            description: startup.description || existing.description,
            founder: startup.founder || existing.founder,
            github: startup.github || existing.github,
            logo: startup.logo || existing.logo,
            teamSize: startup.teamSize || existing.teamSize,
            foundedYear: startup.foundedYear || existing.foundedYear,
            location: startup.location || existing.location,
            techStack: startup.techStack?.length
              ? [...new Set([...existing.techStack, ...startup.techStack])]
              : existing.techStack,
          },
        });

        // Add new sources (avoid duplicates)
        for (const source of sources) {
          const sourceExists = existing.sources.some(
            (s) => s.platform === source.platform && s.url === source.url
          );
          if (!sourceExists) {
            await prisma.source.create({
              data: {
                startupId: existing.id,
                ...source,
              },
            });
          }
        }

        // Add new hiring signals
        for (const signal of hiringSignals) {
          await prisma.hiringSignal.create({
            data: {
              startupId: existing.id,
              platform: signal.platform,
              role: signal.role,
              message: signal.message,
              url: signal.url,
              location: signal.location,
              remote: signal.remote || false,
              date: signal.date || new Date(),
              score: signal.score || 0,
            },
          });
        }

        // Recalculate score
        const updatedStartup = await prisma.startup.findUnique({
          where: { id: existing.id },
          include: { sources: true, hiringSignals: true },
        });

        if (updatedStartup) {
          const scoreResult = calculateScore({
            ...updatedStartup,
            sources: updatedStartup.sources.map((s) => ({
              platform: s.platform,
              signalType: s.signalType,
              confidence: s.confidence,
            })),
            hiringSignals: updatedStartup.hiringSignals.map((h) => ({
              platform: h.platform,
              score: h.score,
            })),
          });

          await prisma.startup.update({
            where: { id: existing.id },
            data: { score: scoreResult.score },
          });
        }

        updatedCount++;
      } else {
        // Calculate score for new startup
        const scoreResult = calculateScore({
          ...startup,
          sources: sources.map((s) => ({
            platform: s.platform,
            signalType: s.signalType,
            confidence: s.confidence,
          })),
          hiringSignals: hiringSignals.map((h) => ({
            platform: h.platform,
            score: h.score || 0,
          })),
        });

        // Create new startup
        await prisma.startup.create({
          data: {
            name: startup.name,
            website: startup.website,
            description: startup.description,
            founder: startup.founder,
            github: startup.github,
            logo: startup.logo,
            teamSize: startup.teamSize,
            foundedYear: startup.foundedYear,
            location: startup.location,
            techStack: startup.techStack || [],
            score: scoreResult.score,
            sources: {
              create: sources.map((s) => ({
                platform: s.platform,
                url: s.url,
                signalType: s.signalType,
                confidence: s.confidence,
                rawData: s.rawData,
              })),
            },
            hiringSignals: {
              create: hiringSignals.map((h) => ({
                platform: h.platform,
                role: h.role,
                message: h.message,
                url: h.url,
                location: h.location,
                remote: h.remote || false,
                date: h.date || new Date(),
                score: h.score || 0,
              })),
            },
          },
        });

        newCount++;
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        totalCollected: results.length,
        newStartups: newCount,
        updatedStartups: updatedCount,
      },
      stats,
    });
  } catch (error) {
    console.error("POST /api/collect error:", error);
    return NextResponse.json(
      { error: "Data collection failed", details: String(error) },
      { status: 500 }
    );
  }
}
