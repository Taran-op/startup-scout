/**
 * Product Hunt Data Collector
 * Uses the Product Hunt GraphQL API (free for public data)
 * Requires OAuth2 client credentials
 */

import axios from "axios";
import {
  CollectionResult,
  CollectorConfig,
  CollectorStats,
} from "./types";

const PH_API = "https://api.producthunt.com/v2/api/graphql";

/**
 * Get Product Hunt access token using client credentials
 */
async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.PRODUCTHUNT_CLIENT_ID;
  const clientSecret = process.env.PRODUCTHUNT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.warn("Product Hunt API credentials not configured. Skipping.");
    return null;
  }

  try {
    const response = await axios.post(
      "https://api.producthunt.com/v2/oauth/token",
      {
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
      }
    );
    return response.data.access_token;
  } catch (error) {
    console.error("Failed to get Product Hunt access token:", error);
    return null;
  }
}

interface PHPost {
  id: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  website: string;
  votesCount: number;
  createdAt: string;
  thumbnail: {
    url: string;
  } | null;
  makers: {
    id: string;
    name: string;
    username: string;
    twitterUsername: string | null;
    websiteUrl: string | null;
  }[];
  topics: {
    edges: {
      node: {
        name: string;
      };
    }[];
  };
}

/**
 * Query Product Hunt for recent launches
 */
async function queryRecentLaunches(
  token: string,
  config: CollectorConfig
): Promise<PHPost[]> {
  const query = `
    query {
      posts(
        order: NEWEST
        first: 20
      ) {
        edges {
          node {
            id
            name
            tagline
            description
            url
            website
            votesCount
            createdAt
            thumbnail {
              url
            }
            makers {
              id
              name
              username
              twitterUsername
              websiteUrl
            }
            topics {
              edges {
                node {
                  name
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      PH_API,
      { query },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    return response.data.data.posts.edges.map(
      (edge: { node: PHPost }) => edge.node
    );
  } catch (error) {
    console.error("Product Hunt query error:", error);
    return [];
  }
}

/**
 * Check if a PH post is tech/developer related
 */
function isTechStartup(post: PHPost): boolean {
  const text = `${post.name} ${post.tagline} ${post.description}`.toLowerCase();
  const topics = post.topics.edges.map((e) => e.node.name.toLowerCase());

  const techKeywords = [
    "developer", "api", "code", "programming", "saas", "devtools",
    "open source", "react", "nextjs", "nodejs", "typescript",
    "frontend", "backend", "database", "ai", "machine learning",
    "automation", "productivity", "design", "no-code", "low-code",
  ];

  const techTopics = [
    "developer tools", "saas", "tech", "artificial intelligence",
    "web app", "productivity", "design tools", "open source",
  ];

  return (
    techKeywords.some((k) => text.includes(k)) ||
    techTopics.some((t) => topics.includes(t))
  );
}

/**
 * Collect startup data from Product Hunt
 */
export async function collectFromProductHunt(
  config: CollectorConfig
): Promise<{ results: CollectionResult[]; stats: CollectorStats }> {
  const startTime = Date.now();
  const results: CollectionResult[] = [];
  let errorCount = 0;
  const maxResults = config.maxResults || 15;

  const token = await getAccessToken();
  if (!token) {
    return {
      results: [],
      stats: {
        platform: "producthunt",
        found: 0,
        errors: 1,
        duration: Date.now() - startTime,
      },
    };
  }

  try {
    const posts = await queryRecentLaunches(token, config);

    for (const post of posts) {
      if (results.length >= maxResults) break;
      if (!isTechStartup(post)) continue;

      const maker = post.makers[0];
      const confidence = 0.5 + (post.votesCount > 100 ? 0.2 : post.votesCount > 30 ? 0.1 : 0);
      const topics = post.topics.edges.map((e) => e.node.name);

      results.push({
        startup: {
          name: post.name,
          website: post.website,
          description: `${post.tagline}. ${post.description || ""}`.trim(),
          founder: maker?.name,
          logo: post.thumbnail?.url,
          techStack: topics,
        },
        sources: [
          {
            platform: "producthunt",
            url: post.url,
            signalType: "product_launch",
            confidence,
            rawData: JSON.stringify({
              votes: post.votesCount,
              makers: post.makers.map((m) => m.name),
              topics,
            }),
          },
        ],
        hiringSignals: [
          {
            platform: "producthunt",
            message: `${post.name} launched on Product Hunt: ${post.tagline}`,
            url: post.url,
            remote: config.remote || false,
            date: new Date(post.createdAt),
            score: Math.round(confidence * 100),
          },
        ],
      });
    }
  } catch (error) {
    errorCount++;
    console.error("Product Hunt collection error:", error);
  }

  return {
    results,
    stats: {
      platform: "producthunt",
      found: results.length,
      errors: errorCount,
      duration: Date.now() - startTime,
    },
  };
}
