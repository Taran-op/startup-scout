/**
 * Hacker News Data Collector
 * Uses the Algolia Search API (100% free, no API key required)
 * https://hn.algolia.com/api
 *
 * Searches "Who is Hiring" threads and hiring-related stories
 */

import axios from "axios";
import {
  CollectionResult,
  CollectorConfig,
  CollectorStats,
} from "./types";

const HN_API = "https://hn.algolia.com/api/v1";

interface HNHit {
  objectID: string;
  title?: string;
  story_title?: string;
  comment_text?: string;
  story_text?: string;
  author: string;
  url?: string;
  story_url?: string;
  created_at: string;
  points?: number;
  num_comments?: number;
  _tags: string[];
}

interface HNSearchResponse {
  hits: HNHit[];
  nbHits: number;
  page: number;
  nbPages: number;
}

/**
 * Parse a HN "Who is Hiring" comment for company/role info
 * These comments typically follow the format:
 * "Company Name | Role | Location | Remote | URL"
 */
function parseHiringComment(text: string): {
  company?: string;
  role?: string;
  location?: string;
  remote: boolean;
  url?: string;
  description: string;
} {
  // Strip HTML tags
  const clean = text.replace(/<[^>]*>/g, " ").replace(/&[^;]+;/g, " ").trim();
  const remote = /remote/i.test(clean);

  // Try to parse pipe-separated format: "Company | Role | Location"
  const lines = clean.split("\n").filter((l) => l.trim().length > 0);
  const firstLine = lines[0] || "";
  const parts = firstLine.split("|").map((p) => p.trim());

  let company: string | undefined;
  let role: string | undefined;
  let location: string | undefined;

  if (parts.length >= 2) {
    company = parts[0];
    role = parts[1];
    if (parts.length >= 3) {
      location = parts[2];
    }
  }

  // Try to find URL
  const urlMatch = clean.match(/https?:\/\/[^\s<>"]+/);
  const url = urlMatch ? urlMatch[0] : undefined;

  // Role detection
  const rolePatterns = [
    /frontend/i,
    /react/i,
    /full[- ]?stack/i,
    /node\.?js/i,
    /software engineer/i,
    /web developer/i,
    /javascript/i,
    /typescript/i,
  ];

  const hasRelevantRole = rolePatterns.some((p) => p.test(clean));

  return {
    company: company && company.length < 60 ? company : undefined,
    role: role && role.length < 80 ? role : undefined,
    location,
    remote,
    url,
    description: clean.substring(0, 500),
  };
}

/**
 * Search for "Who is Hiring" threads
 */
async function searchWhoIsHiring(
  config: CollectorConfig,
  maxResults: number
): Promise<CollectionResult[]> {
  const results: CollectionResult[] = [];
  const seen = new Set<string>();

  try {
    // Search for comments in "Who is Hiring" threads
    const searchTerms = config.searchTerms.length > 0
      ? config.searchTerms
      : ["frontend", "react", "developer"];

    for (const term of searchTerms) {
      if (results.length >= maxResults) break;

      const response = await axios.get<HNSearchResponse>(
        `${HN_API}/search`,
        {
          params: {
            query: `"who is hiring" ${term}`,
            tags: "comment",
            hitsPerPage: Math.min(20, maxResults),
            numericFilters: `created_at_i>${Math.floor(Date.now() / 1000) - 90 * 24 * 60 * 60}`, // Last 90 days
          },
        }
      );

      for (const hit of response.data.hits) {
        if (results.length >= maxResults) break;
        if (!hit.comment_text) continue;

        const parsed = parseHiringComment(hit.comment_text);
        if (!parsed.company) continue;

        // Deduplicate
        const key = parsed.company.toLowerCase().replace(/\s+/g, "");
        if (seen.has(key)) continue;
        seen.add(key);

        // Filter for location/remote if specified
        if (config.location) {
          const locationLower = config.location.toLowerCase();
          const commentLower = hit.comment_text.toLowerCase();
          if (
            !commentLower.includes(locationLower) &&
            !commentLower.includes("remote") &&
            !commentLower.includes("worldwide")
          ) {
            continue;
          }
        }

        if (config.remote && !parsed.remote) continue;

        const confidence = parsed.role ? 0.7 : 0.5;

        results.push({
          startup: {
            name: parsed.company,
            website: parsed.url,
            description: parsed.description,
            location: parsed.location,
          },
          sources: [
            {
              platform: "hackernews",
              url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
              signalType: "hiring_post",
              confidence,
              rawData: JSON.stringify({
                author: hit.author,
                created_at: hit.created_at,
                points: hit.points,
              }),
            },
          ],
          hiringSignals: [
            {
              platform: "hackernews",
              role: parsed.role || "Developer",
              message: parsed.description,
              url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
              location: parsed.location || config.location,
              remote: parsed.remote || config.remote || false,
              date: new Date(hit.created_at),
              score: Math.round(confidence * 100),
            },
          ],
        });
      }

      // Small delay between requests
      await new Promise((r) => setTimeout(r, 500));
    }
  } catch (error) {
    console.error("Hacker News search error:", error);
  }

  return results;
}

/**
 * Search for hiring-related stories on HN
 */
async function searchHiringStories(
  config: CollectorConfig,
  maxResults: number
): Promise<CollectionResult[]> {
  const results: CollectionResult[] = [];

  try {
    const response = await axios.get<HNSearchResponse>(
      `${HN_API}/search`,
      {
        params: {
          query: "startup hiring developer",
          tags: "story",
          hitsPerPage: Math.min(10, maxResults),
          numericFilters: `created_at_i>${Math.floor(Date.now() / 1000) - 60 * 24 * 60 * 60}`,
        },
      }
    );

    for (const hit of response.data.hits) {
      if (results.length >= maxResults) break;
      if (!hit.title) continue;

      results.push({
        startup: {
          name: hit.author,
          website: hit.url,
          description: hit.title,
        },
        sources: [
          {
            platform: "hackernews",
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            signalType: "hiring_post",
            confidence: 0.4,
          },
        ],
        hiringSignals: [
          {
            platform: "hackernews",
            message: hit.title,
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            remote: config.remote || false,
            date: new Date(hit.created_at),
            score: 40,
          },
        ],
      });
    }
  } catch (error) {
    console.error("HN story search error:", error);
  }

  return results;
}

/**
 * Collect startup data from Hacker News
 */
export async function collectFromHackerNews(
  config: CollectorConfig
): Promise<{ results: CollectionResult[]; stats: CollectorStats }> {
  const startTime = Date.now();
  const maxResults = config.maxResults || 15;

  const whoIsHiring = await searchWhoIsHiring(config, maxResults);
  const stories = await searchHiringStories(
    config,
    Math.max(0, maxResults - whoIsHiring.length)
  );

  const results = [...whoIsHiring, ...stories].slice(0, maxResults);

  return {
    results,
    stats: {
      platform: "hackernews",
      found: results.length,
      errors: 0,
      duration: Date.now() - startTime,
    },
  };
}
