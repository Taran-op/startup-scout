/**
 * RemoteOK Data Collector
 * Uses the public RemoteOK JSON API (100% free, no API key required)
 * https://remoteok.com/api
 *
 * Returns remote job listings — excellent for finding startups hiring remotely
 */

import axios from "axios";
import {
  CollectionResult,
  CollectorConfig,
  CollectorStats,
} from "./types";

const REMOTEOK_API = "https://remoteok.com/api";

interface RemoteOKJob {
  slug: string;
  id: string;
  epoch: string;
  date: string;
  company: string;
  company_logo: string;
  position: string;
  tags: string[];
  logo: string;
  description: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  url: string;
  apply_url?: string;
}

/**
 * Check if a job matches our search criteria
 */
function matchesSearch(job: RemoteOKJob, config: CollectorConfig): boolean {
  const searchTerms = config.searchTerms.length > 0
    ? config.searchTerms
    : ["frontend", "react", "javascript", "typescript", "node"];

  const text = `${job.position} ${job.description} ${job.tags.join(" ")}`.toLowerCase();

  return searchTerms.some((term) => text.includes(term.toLowerCase()));
}

/**
 * Calculate confidence that this is a startup (vs. big company)
 */
function calculateStartupConfidence(job: RemoteOKJob): number {
  let confidence = 0.4; // Base — it's actively hiring, that's a strong signal

  const companyLower = job.company.toLowerCase();
  const descLower = job.description.toLowerCase();

  // Big company exclusions (lower confidence)
  const bigCompanies = [
    "google", "amazon", "meta", "microsoft", "apple", "netflix",
    "uber", "airbnb", "salesforce", "oracle", "ibm", "intel",
    "adobe", "spotify", "twitter", "stripe",
  ];
  if (bigCompanies.some((c) => companyLower.includes(c))) {
    return 0.1;
  }

  // Startup indicators (higher confidence)
  if (descLower.includes("startup") || descLower.includes("early stage")) confidence += 0.2;
  if (descLower.includes("small team") || descLower.includes("founding")) confidence += 0.15;
  if (descLower.includes("series a") || descLower.includes("seed")) confidence += 0.15;
  if (descLower.includes("equity") || descLower.includes("stock options")) confidence += 0.1;

  // Tags that suggest startup
  const startupTags = ["startup", "early-stage", "seed", "series-a"];
  if (job.tags.some((t) => startupTags.includes(t.toLowerCase()))) confidence += 0.15;

  // Remote-first is common for startups
  if (job.location?.toLowerCase().includes("worldwide") ||
      job.location?.toLowerCase().includes("anywhere")) {
    confidence += 0.05;
  }

  return Math.min(confidence, 1.0);
}

/**
 * Extract tech stack from job tags and description
 */
function extractTechStack(job: RemoteOKJob): string[] {
  const techKeywords = [
    "react", "next.js", "nextjs", "vue", "angular", "svelte",
    "node", "nodejs", "python", "go", "golang", "rust",
    "typescript", "javascript", "tailwind", "graphql",
    "postgresql", "mongodb", "redis", "aws", "docker",
  ];

  const text = `${job.tags.join(" ")} ${job.description}`.toLowerCase();
  return techKeywords.filter((tech) => text.includes(tech));
}

/**
 * Collect startup data from RemoteOK
 */
export async function collectFromRemoteOK(
  config: CollectorConfig
): Promise<{ results: CollectionResult[]; stats: CollectorStats }> {
  const startTime = Date.now();
  const results: CollectionResult[] = [];
  const seen = new Set<string>();
  let errorCount = 0;
  const maxResults = config.maxResults || 15;

  try {
    const response = await axios.get<RemoteOKJob[]>(REMOTEOK_API, {
      headers: {
        // RemoteOK requires a User-Agent
        "User-Agent": "StartupScoutAI/1.0",
        Accept: "application/json",
      },
    });

    // First element is metadata, skip it
    const jobs = Array.isArray(response.data)
      ? response.data.filter((item) => item && item.company)
      : [];

    for (const job of jobs) {
      if (results.length >= maxResults) break;

      // Filter by search terms
      if (!matchesSearch(job, config)) continue;

      // Deduplicate by company
      const companyKey = job.company.toLowerCase().replace(/\s+/g, "");
      if (seen.has(companyKey)) continue;
      seen.add(companyKey);

      const confidence = calculateStartupConfidence(job);

      // Skip if clearly not a startup (very low confidence)
      if (confidence < 0.2) continue;

      const techStack = extractTechStack(job);

      results.push({
        startup: {
          name: job.company,
          logo: job.company_logo || job.logo || undefined,
          description: job.description.replace(/<[^>]*>/g, "").substring(0, 300),
          location: job.location || "Remote",
          techStack,
        },
        sources: [
          {
            platform: "remoteok",
            url: `https://remoteok.com${job.url || ""}`,
            signalType: "job_listing",
            confidence,
            rawData: JSON.stringify({
              position: job.position,
              tags: job.tags,
              salary_min: job.salary_min,
              salary_max: job.salary_max,
            }),
          },
        ],
        hiringSignals: [
          {
            platform: "remoteok",
            role: job.position,
            message: `${job.company} is hiring: ${job.position}`,
            url: `https://remoteok.com${job.url || ""}`,
            location: job.location || "Remote",
            remote: true,
            date: new Date(job.date || job.epoch),
            score: Math.round(confidence * 100),
          },
        ],
      });
    }
  } catch (error) {
    errorCount++;
    console.error("RemoteOK fetch error:", error);
  }

  return {
    results,
    stats: {
      platform: "remoteok",
      found: results.length,
      errors: errorCount,
      duration: Date.now() - startTime,
    },
  };
}
