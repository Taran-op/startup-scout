/**
 * Startup Scoring Engine
 * Calculates a 0-100 score for each startup based on multiple signals
 */

export interface ScoreBreakdown {
  hiringSignals: number;       // +20 max: Has hiring posts/signals
  startupAge: number;          // +15 max: Founded < 2 years ago
  teamSize: number;            // +15 max: Team size < 20
  githubActivity: number;      // +10 max: Active GitHub presence
  productLaunched: number;     // +10 max: Launched on Product Hunt
  founderPresence: number;     // +10 max: Founder has public profiles
  multipleSignals: number;     // +10 max: Signals from multiple sources
  hasWebsite: number;          // +5 max:  Has a website
  hasDescription: number;      // +5 max:  Has a clear description
}

export interface ScoreResult {
  score: number;               // 0-100
  label: "High" | "Medium" | "Low";
  confidence: string;          // "High Hiring Probability", etc.
  breakdown: ScoreBreakdown;
}

interface StartupData {
  name: string;
  website?: string | null;
  description?: string | null;
  founder?: string | null;
  github?: string | null;
  twitter?: string | null;
  linkedin?: string | null;
  teamSize?: number | null;
  foundedYear?: number | null;
  sources?: {
    platform: string;
    signalType: string;
    confidence: number;
  }[];
  hiringSignals?: {
    platform: string;
    score: number;
  }[];
}

/**
 * Calculate the startup score
 */
export function calculateScore(data: StartupData): ScoreResult {
  const breakdown: ScoreBreakdown = {
    hiringSignals: 0,
    startupAge: 0,
    teamSize: 0,
    githubActivity: 0,
    productLaunched: 0,
    founderPresence: 0,
    multipleSignals: 0,
    hasWebsite: 0,
    hasDescription: 0,
  };

  const signals = data.hiringSignals || [];
  const sources = data.sources || [];

  // 1. Hiring Signals (+20 max)
  if (signals.length > 0) {
    breakdown.hiringSignals = Math.min(20, 10 + signals.length * 5);
  }

  // 2. Startup Age (+15 max)
  if (data.foundedYear) {
    const age = new Date().getFullYear() - data.foundedYear;
    if (age <= 1) breakdown.startupAge = 15;
    else if (age <= 2) breakdown.startupAge = 12;
    else if (age <= 3) breakdown.startupAge = 8;
    else if (age <= 5) breakdown.startupAge = 4;
  }

  // 3. Team Size (+15 max)
  if (data.teamSize) {
    if (data.teamSize <= 10) breakdown.teamSize = 15;
    else if (data.teamSize <= 20) breakdown.teamSize = 12;
    else if (data.teamSize <= 50) breakdown.teamSize = 6;
  } else {
    // Unknown team size — give partial credit (likely small if early stage)
    breakdown.teamSize = 8;
  }

  // 4. GitHub Activity (+10 max)
  const hasGithub = sources.some((s) => s.platform === "github");
  if (data.github || hasGithub) {
    breakdown.githubActivity = 10;
  }

  // 5. Product Launched (+10 max)
  const hasProductLaunch = sources.some(
    (s) => s.platform === "producthunt" || s.signalType === "product_launch"
  );
  if (hasProductLaunch) {
    breakdown.productLaunched = 10;
  }

  // 6. Founder Presence (+10 max)
  let founderScore = 0;
  if (data.founder) founderScore += 4;
  if (data.twitter) founderScore += 3;
  if (data.linkedin) founderScore += 3;
  breakdown.founderPresence = Math.min(10, founderScore);

  // 7. Multiple Signal Sources (+10 max)
  const uniquePlatforms = new Set(sources.map((s) => s.platform));
  if (uniquePlatforms.size >= 3) breakdown.multipleSignals = 10;
  else if (uniquePlatforms.size >= 2) breakdown.multipleSignals = 6;
  else if (uniquePlatforms.size >= 1) breakdown.multipleSignals = 2;

  // 8. Has Website (+5 max)
  if (data.website) {
    breakdown.hasWebsite = 5;
  }

  // 9. Has Description (+5 max)
  if (data.description && data.description.length > 20) {
    breakdown.hasDescription = 5;
  }

  // Calculate total
  const score = Math.min(
    100,
    Object.values(breakdown).reduce((sum, val) => sum + val, 0)
  );

  // Determine label
  let label: "High" | "Medium" | "Low";
  let confidence: string;

  if (score >= 75) {
    label = "High";
    confidence = "High Hiring Probability";
  } else if (score >= 50) {
    label = "Medium";
    confidence = "Moderate Hiring Probability";
  } else {
    label = "Low";
    confidence = "Low Hiring Probability";
  }

  return { score, label, confidence, breakdown };
}

/**
 * Re-score a startup with full database data
 */
export function rescoreStartup(startup: {
  name: string;
  website: string | null;
  description: string | null;
  founder: string | null;
  github: string | null;
  twitter: string | null;
  linkedin: string | null;
  teamSize: number | null;
  foundedYear: number | null;
  sources: { platform: string; signalType: string; confidence: number }[];
  hiringSignals: { platform: string; score: number }[];
}): ScoreResult {
  return calculateScore({
    name: startup.name,
    website: startup.website,
    description: startup.description,
    founder: startup.founder,
    github: startup.github,
    twitter: startup.twitter,
    linkedin: startup.linkedin,
    teamSize: startup.teamSize,
    foundedYear: startup.foundedYear,
    sources: startup.sources,
    hiringSignals: startup.hiringSignals,
  });
}
