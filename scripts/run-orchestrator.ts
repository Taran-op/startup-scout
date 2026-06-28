import "dotenv/config";
import { runAllCollectors } from "../src/lib/collectors";
import { prisma } from "../src/lib/prisma";
import { calculateScore } from "../src/lib/scoring/engine";

async function main() {
  console.log("🚀 Starting data collection orchestrator...");

  try {
    const config = {
      searchTerms: ["frontend developer", "react", "hiring"],
      location: "India",
      remote: true,
      maxResults: 15,
    };

    const { results, stats } = await runAllCollectors(config);
    
    console.log(`\n📊 Collection Stats:`);
    stats.forEach(stat => {
      console.log(`  - ${stat.platform}: Found ${stat.found} (${stat.duration}ms) - Errors: ${stat.errors}`);
    });

    console.log(`\n💾 Found ${results.length} unique startups. Saving to database...`);

    let newCount = 0;
    let updatedCount = 0;

    for (const result of results) {
      const { startup, sources, hiringSignals } = result;

      const existing = await prisma.startup.findFirst({
        where: { name: { equals: startup.name, mode: "insensitive" } },
        include: { sources: true, hiringSignals: true },
      });

      if (existing) {
        // Simple update logic for the CLI script
        await prisma.startup.update({
          where: { id: existing.id },
          data: {
            website: startup.website || existing.website,
            description: startup.description || existing.description,
            score: existing.score, // keep simple
          },
        });
        updatedCount++;
      } else {
        // Calculate score for new startup
        const scoreResult = calculateScore({
          ...startup,
          sources: sources.map((s) => ({ platform: s.platform, signalType: s.signalType, confidence: s.confidence })),
          hiringSignals: hiringSignals.map((h) => ({ platform: h.platform, score: h.score || 0 })),
        });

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

    console.log(`\n✅ Done! Added ${newCount} new startups and updated ${updatedCount}.`);
  } catch (error) {
    console.error("❌ Orchestrator failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
