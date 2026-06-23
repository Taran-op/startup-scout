/**
 * DEV.to Data Collector
 * Uses the public DEV.to API (100% free, no API key required)
 * https://developers.forem.com/api/v1
 *
 * Searches for articles tagged with hiring, startup, jobs
 */

import axios from "axios";
import {
  CollectionResult,
  CollectorConfig,
  CollectorStats,
} from "./types";

const DEVTO_API = "https://dev.to/api";

interface DevToArticle {
  id: number;
  title: string;
  description: string;
  body_markdown?: string;
  url: string;
  published_at: string;
  tag_list: string[];
  user: {
    name: string;
    username: string;
    profile_image: string;
    website_url: string | null;
    github_username: string | null;
    twitter_username: string | null;
  };
  organization?: {
    name: string;
    username: string;
    slug: string;
    profile_image: string;
  };
  positive_reactions_count: number;
  comments_count: number;
  reading_time_minutes: number;
}

/**
 * Detect if an article is about hiring
 */
function isHiringArticle(article: DevToArticle): boolean {
  const text = `${article.title} ${article.description}`.toLowerCase();
  const tags = article.tag_list.map((t) => t.toLowerCase());

  const hiringKeywords = [
    "hiring",
    "we're hiring",
    "we are hiring",
    "job opening",
    "join our team",
    "looking for",
    "developer needed",
    "open position",
    "career",
  ];

  const hasHiringTag = tags.some((t) =>
    ["hiring", "jobs", "career", "joboffer", "jobpost"].includes(t)
  );
  const hasHiringKeyword = hiringKeywords.some((k) => text.includes(k));

  return hasHiringTag || hasHiringKeyword;
}

/**
 * Extract role information from article
 */
function extractRole(article: DevToArticle): string | undefined {
  const text = `${article.title} ${article.description}`.toLowerCase();

  const roles = [
    { pattern: /frontend\s*(developer|engineer)/i, name: "Frontend Developer" },
    { pattern: /react\s*(developer|engineer)/i, name: "React Developer" },
    { pattern: /full[- ]?stack\s*(developer|engineer)/i, name: "Full Stack Developer" },
    { pattern: /node\.?js\s*(developer|engineer)/i, name: "Node.js Developer" },
    { pattern: /software\s*engineer/i, name: "Software Engineer" },
    { pattern: /web\s*developer/i, name: "Web Developer" },
    { pattern: /javascript\s*(developer|engineer)/i, name: "JavaScript Developer" },
    { pattern: /typescript\s*(developer|engineer)/i, name: "TypeScript Developer" },
  ];

  for (const { pattern, name } of roles) {
    if (pattern.test(text)) return name;
  }

  return undefined;
}

/**
 * Calculate confidence for a DEV.to article
 */
function calculateConfidence(article: DevToArticle): number {
  let confidence = 0.3;

  const tags = article.tag_list.map((t) => t.toLowerCase());
  const text = `${article.title} ${article.description}`.toLowerCase();

  // Hiring-specific tags
  if (tags.includes("hiring") || tags.includes("jobs")) confidence += 0.2;

  // Organization post (more likely a real startup)
  if (article.organization) confidence += 0.15;

  // Engagement signals
  if (article.positive_reactions_count > 10) confidence += 0.1;
  if (article.comments_count > 5) confidence += 0.05;

  // Recency
  const daysSincePublished =
    (Date.now() - new Date(article.published_at).getTime()) /
    (1000 * 60 * 60 * 24);
  if (daysSincePublished < 30) confidence += 0.1;
  if (daysSincePublished < 7) confidence += 0.1;

  // Direct hiring keywords
  if (text.includes("hiring") || text.includes("we're hiring")) confidence += 0.1;
  if (text.includes("apply") || text.includes("remote")) confidence += 0.05;

  return Math.min(confidence, 1.0);
}

/**
 * Collect startup data from DEV.to
 */
export async function collectFromDevTo(
  config: CollectorConfig
): Promise<{ results: CollectionResult[]; stats: CollectorStats }> {
  const startTime = Date.now();
  const results: CollectionResult[] = [];
  const seen = new Set<string>();
  let errorCount = 0;
  const maxResults = config.maxResults || 15;

  // Search strategies
  const searchTags = ["hiring", "startup", "jobs", "career"];
  const searchQueries = config.searchTerms.length > 0
    ? config.searchTerms
    : ["hiring developer", "startup hiring", "frontend developer"];

  // Strategy 1: Search by tags
  for (const tag of searchTags) {
    if (results.length >= maxResults) break;

    try {
      const response = await axios.get<DevToArticle[]>(`${DEVTO_API}/articles`, {
        params: {
          tag,
          per_page: 15,
          state: "rising",
        },
        headers: {
          Accept: "application/json",
        },
      });

      for (const article of response.data) {
        if (results.length >= maxResults) break;
        if (!isHiringArticle(article)) continue;

        const authorKey = (
          article.organization?.name || article.user.name
        ).toLowerCase().replace(/\s+/g, "");
        if (seen.has(authorKey)) continue;
        seen.add(authorKey);

        const confidence = calculateConfidence(article);
        const role = extractRole(article);

        results.push({
          startup: {
            name: article.organization?.name || article.user.name,
            website: article.user.website_url || undefined,
            description: article.description,
            founder: article.user.name,
            github: article.user.github_username
              ? `https://github.com/${article.user.github_username}`
              : undefined,
            logo: article.organization?.profile_image || article.user.profile_image,
          },
          sources: [
            {
              platform: "devto",
              url: article.url,
              signalType: "article",
              confidence,
              rawData: JSON.stringify({
                tags: article.tag_list,
                reactions: article.positive_reactions_count,
                comments: article.comments_count,
              }),
            },
          ],
          hiringSignals: [
            {
              platform: "devto",
              role: role || "Developer",
              message: `${article.title}: ${article.description}`,
              url: article.url,
              location: config.location,
              remote: config.remote || /remote/i.test(article.title + article.description),
              date: new Date(article.published_at),
              score: Math.round(confidence * 100),
            },
          ],
        });
      }

      await new Promise((r) => setTimeout(r, 500));
    } catch (error) {
      errorCount++;
      console.error(`DEV.to search error for tag "${tag}":`, error);
    }
  }

  // Strategy 2: Search by query
  for (const query of searchQueries) {
    if (results.length >= maxResults) break;

    try {
      const response = await axios.get<DevToArticle[]>(`${DEVTO_API}/articles`, {
        params: {
          per_page: 10,
          state: "rising",
        },
        headers: {
          Accept: "application/json",
        },
      });

      for (const article of response.data) {
        if (results.length >= maxResults) break;

        const text = `${article.title} ${article.description}`.toLowerCase();
        if (!text.includes(query.toLowerCase().split(" ")[0])) continue;
        if (!isHiringArticle(article)) continue;

        const authorKey = (
          article.organization?.name || article.user.name
        ).toLowerCase().replace(/\s+/g, "");
        if (seen.has(authorKey)) continue;
        seen.add(authorKey);

        const confidence = calculateConfidence(article);

        results.push({
          startup: {
            name: article.organization?.name || article.user.name,
            website: article.user.website_url || undefined,
            description: article.description,
            founder: article.user.name,
            logo: article.organization?.profile_image || article.user.profile_image,
          },
          sources: [
            {
              platform: "devto",
              url: article.url,
              signalType: "article",
              confidence,
            },
          ],
          hiringSignals: [
            {
              platform: "devto",
              message: article.title,
              url: article.url,
              remote: config.remote || false,
              date: new Date(article.published_at),
              score: Math.round(confidence * 100),
            },
          ],
        });
      }

      await new Promise((r) => setTimeout(r, 500));
    } catch (error) {
      errorCount++;
      console.error(`DEV.to query search error:`, error);
    }
  }

  return {
    results,
    stats: {
      platform: "devto",
      found: results.length,
      errors: errorCount,
      duration: Date.now() - startTime,
    },
  };
}
