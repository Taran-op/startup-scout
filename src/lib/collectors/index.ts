/**
 * Data Collection Orchestrator
 * Runs all collectors, deduplicates results, and upserts into database
 */

import { collectFromGitHub } from "./github";
import { collectFromHackerNews } from "./hackernews";
import { collectFromDevTo } from "./devto";
import { collectFromRemoteOK } from "./remoteok";
import { collectFromProductHunt } from "./producthunt";
import { CollectionResult, CollectorConfig, CollectorStats } from "./types";

export interface OrchestrationResult {
  totalFound: number;
  newStartups: number;
  updatedStartups: number;
  stats: CollectorStats[];
  errors: string[];
}

/**
 * Deduplicate results by startup name
 */
function deduplicateResults(
  allResults: CollectionResult[]
): CollectionResult[] {
  const map = new Map<string, CollectionResult>();

  for (const result of allResults) {
    const key = result.startup.name.toLowerCase().replace(/[^a-z0-9]/g, "");

    if (map.has(key)) {
      // Merge sources and signals into existing entry
      const existing = map.get(key)!;
      existing.sources.push(...result.sources);
      existing.hiringSignals.push(...result.hiringSignals);

      // Fill in missing fields
      if (!existing.startup.website && result.startup.website)
        existing.startup.website = result.startup.website;
      if (!existing.startup.description && result.startup.description)
        existing.startup.description = result.startup.description;
      if (!existing.startup.founder && result.startup.founder)
        existing.startup.founder = result.startup.founder;
      if (!existing.startup.github && result.startup.github)
        existing.startup.github = result.startup.github;
      if (!existing.startup.logo && result.startup.logo)
        existing.startup.logo = result.startup.logo;
      if (!existing.startup.foundedYear && result.startup.foundedYear)
        existing.startup.foundedYear = result.startup.foundedYear;

      // Merge tech stacks
      const techSet = new Set([
        ...(existing.startup.techStack || []),
        ...(result.startup.techStack || []),
      ]);
      existing.startup.techStack = [...techSet];
    } else {
      map.set(key, { ...result });
    }
  }

  return [...map.values()];
}

import { translateToEnglish } from "./translate";

/**
 * Run all collectors and return combined, deduplicated results
 */
export async function runAllCollectors(
  config: CollectorConfig
): Promise<{ results: CollectionResult[]; stats: CollectorStats[] }> {
  const allResults: CollectionResult[] = [];
  const allStats: CollectorStats[] = [];

  // Run collectors in parallel for speed
  const collectors = [
    collectFromGitHub(config).catch((e) => {
      console.error("GitHub collector failed:", e);
      return { results: [], stats: { platform: "github", found: 0, errors: 1, duration: 0 } };
    }),
    collectFromHackerNews(config).catch((e) => {
      console.error("HN collector failed:", e);
      return { results: [], stats: { platform: "hackernews", found: 0, errors: 1, duration: 0 } };
    }),
    collectFromDevTo(config).catch((e) => {
      console.error("DEV.to collector failed:", e);
      return { results: [], stats: { platform: "devto", found: 0, errors: 1, duration: 0 } };
    }),
    collectFromRemoteOK(config).catch((e) => {
      console.error("RemoteOK collector failed:", e);
      return { results: [], stats: { platform: "remoteok", found: 0, errors: 1, duration: 0 } };
    }),
    collectFromProductHunt(config).catch((e) => {
      console.error("Product Hunt collector failed:", e);
      return { results: [], stats: { platform: "producthunt", found: 0, errors: 1, duration: 0 } };
    }),
  ];

  const results = await Promise.allSettled(collectors);

  for (const result of results) {
    if (result.status === "fulfilled") {
      allResults.push(...result.value.results);
      allStats.push(result.value.stats);
    }
  }

  const deduplicated = deduplicateResults(allResults);

  // Auto-translate non-English text to English
  console.log(`🌍 Translating ${deduplicated.length} startups to English (if needed)...`);
  for (const item of deduplicated) {
    if (item.startup.description) {
      item.startup.description = await translateToEnglish(item.startup.description);
    }
    
    // Batch translation of hiring signals
    await Promise.all(
      item.hiringSignals.map(async (signal) => {
        signal.message = await translateToEnglish(signal.message) || signal.message;
      })
    );
  }

  return {
    results: deduplicated,
    stats: allStats,
  };
}
