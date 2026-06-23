/**
 * Collector Type Definitions
 * Shared types for all data collection services
 */

export interface CollectedStartup {
  name: string;
  website?: string;
  description?: string;
  founder?: string;
  github?: string;
  logo?: string;
  teamSize?: number;
  foundedYear?: number;
  location?: string;
  techStack?: string[];
}

export interface CollectedSource {
  platform: "github" | "producthunt" | "hackernews" | "devto" | "remoteok" | "manual";
  url: string;
  signalType: "hiring_post" | "repo_activity" | "product_launch" | "job_listing" | "article";
  confidence: number; // 0.0 - 1.0
  rawData?: string;
}

export interface CollectedHiringSignal {
  platform: string;
  role?: string;
  message: string;
  url?: string;
  location?: string;
  remote?: boolean;
  date?: Date;
  score?: number;
}

export interface CollectionResult {
  startup: CollectedStartup;
  sources: CollectedSource[];
  hiringSignals: CollectedHiringSignal[];
}

export interface CollectorConfig {
  searchTerms: string[];
  location?: string;
  remote?: boolean;
  maxResults?: number;
}

export interface CollectorStats {
  platform: string;
  found: number;
  errors: number;
  duration: number; // ms
}
