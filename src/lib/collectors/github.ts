/**
 * GitHub Data Collector
 * Uses the GitHub REST API (free, 5,000 req/hr with token)
 * Searches for startups with hiring signals in repos and issues
 */

import axios from "axios";
import {
  CollectionResult,
  CollectorConfig,
  CollectorStats,
} from "./types";

const GITHUB_API = "https://api.github.com";

interface GitHubRepo {
  full_name: string;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  owner: {
    login: string;
    avatar_url: string;
    type: string; // "Organization" | "User"
    html_url: string;
  };
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  language: string | null;
  topics: string[];
  contributors_url: string;
}

interface GitHubSearchResponse {
  total_count: number;
  items: GitHubRepo[];
}

function getHeaders() {
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
  };
  if (token) {
    headers.Authorization = `token ${token}`;
  }
  return headers;
}

/**
 * Build search queries for hiring signals on GitHub
 */
function buildSearchQueries(config: CollectorConfig): string[] {
  const queries: string[] = [];
  const terms = config.searchTerms.length > 0
    ? config.searchTerms
    : ["frontend developer", "react developer", "hiring"];

  for (const term of terms) {
    // Search in repo names/descriptions
    queries.push(`${term} hiring in:readme,description`);
    queries.push(`${term} "we are hiring" in:readme`);
    queries.push(`${term} "join our team" in:readme`);
  }

  // Search for job listing repos
  queries.push("hiring frontend remote in:name,description");
  queries.push("startup hiring react in:name,description");
  queries.push("looking for developer intern in:readme");

  return queries;
}

/**
 * Determine hiring confidence from repo data
 */
function calculateConfidence(repo: GitHubRepo): number {
  let confidence = 0.3; // Base confidence

  const desc = (repo.description || "").toLowerCase();
  const topics = repo.topics.map((t) => t.toLowerCase());

  // Hiring keywords in description
  if (desc.includes("hiring") || desc.includes("we're hiring")) confidence += 0.2;
  if (desc.includes("join") || desc.includes("apply")) confidence += 0.1;
  if (desc.includes("remote")) confidence += 0.1;

  // Topics
  if (topics.includes("hiring") || topics.includes("jobs")) confidence += 0.15;

  // Recent activity
  const lastPush = new Date(repo.pushed_at);
  const daysSinceLastPush = (Date.now() - lastPush.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceLastPush < 30) confidence += 0.1;
  if (daysSinceLastPush < 7) confidence += 0.1;

  // Organization repos are more likely real companies
  if (repo.owner.type === "Organization") confidence += 0.1;

  return Math.min(confidence, 1.0);
}

/**
 * Extract hiring signals from repo data
 */
function extractHiringSignals(
  repo: GitHubRepo,
  searchTerm: string
): { role?: string; message: string; remote: boolean } {
  const desc = (repo.description || "").toLowerCase();
  let role: string | undefined;
  let remote = false;

  // Try to extract role
  const rolePatterns = [
    /frontend\s*developer/i,
    /react\s*developer/i,
    /full[- ]?stack\s*developer/i,
    /node\.?js\s*developer/i,
    /software\s*engineer/i,
    /web\s*developer/i,
  ];
  for (const pattern of rolePatterns) {
    const match = desc.match(pattern) || searchTerm.match(pattern);
    if (match) {
      role = match[0];
      break;
    }
  }

  if (desc.includes("remote") || searchTerm.includes("remote")) {
    remote = true;
  }

  return {
    role: role || "Developer",
    message: repo.description || `Hiring signal found in ${repo.full_name}`,
    remote,
  };
}

/**
 * Estimate founding year from repo creation date
 */
function estimateFoundedYear(repo: GitHubRepo): number {
  return new Date(repo.created_at).getFullYear();
}

/**
 * Collect startup data from GitHub
 */
export async function collectFromGitHub(
  config: CollectorConfig
): Promise<{ results: CollectionResult[]; stats: CollectorStats }> {
  const startTime = Date.now();
  const results: CollectionResult[] = [];
  const seen = new Set<string>();
  let errorCount = 0;

  const queries = buildSearchQueries(config);
  const maxResults = config.maxResults || 20;

  for (const query of queries) {
    if (results.length >= maxResults) break;

    try {
      const response = await axios.get<GitHubSearchResponse>(
        `${GITHUB_API}/search/repositories`,
        {
          params: {
            q: query,
            sort: "updated",
            order: "desc",
            per_page: Math.min(10, maxResults - results.length),
          },
          headers: getHeaders(),
        }
      );

      for (const repo of response.data.items) {
        // Deduplicate by owner
        const ownerId = repo.owner.login.toLowerCase();
        if (seen.has(ownerId)) continue;
        seen.add(ownerId);

        if (results.length >= maxResults) break;

        const confidence = calculateConfidence(repo);
        const signals = extractHiringSignals(repo, query);

        results.push({
          startup: {
            name: repo.owner.type === "Organization"
              ? repo.owner.login
              : repo.name,
            website: repo.homepage || undefined,
            description: repo.description || undefined,
            founder: repo.owner.type === "User" ? repo.owner.login : undefined,
            github: repo.owner.html_url,
            logo: repo.owner.avatar_url,
            foundedYear: estimateFoundedYear(repo),
            techStack: [repo.language].filter(Boolean) as string[],
          },
          sources: [
            {
              platform: "github",
              url: repo.html_url,
              signalType: "repo_activity",
              confidence,
              rawData: JSON.stringify({
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                issues: repo.open_issues_count,
                pushed_at: repo.pushed_at,
                topics: repo.topics,
              }),
            },
          ],
          hiringSignals: [
            {
              platform: "github",
              role: signals.role,
              message: signals.message,
              url: repo.html_url,
              location: config.location,
              remote: signals.remote || config.remote,
              date: new Date(repo.pushed_at),
              score: Math.round(confidence * 100),
            },
          ],
        });
      }

      // Rate limiting: wait 1s between requests
      await new Promise((r) => setTimeout(r, 1000));
    } catch (error) {
      errorCount++;
      console.error(`GitHub search error for "${query}":`, error);
    }
  }

  return {
    results,
    stats: {
      platform: "github",
      found: results.length,
      errors: errorCount,
      duration: Date.now() - startTime,
    },
  };
}
