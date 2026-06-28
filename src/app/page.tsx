"use client";

/**
 * Startup Scout AI — Main Dashboard
 * Premium dark-mode interface with search, stats, and startup cards
 */

import { useState, useEffect, useCallback } from "react";
import { SearchBar } from "@/components/search-bar";
import { StatsBar } from "@/components/stats-bar";
import { StartupCard } from "@/components/startup-card";
import { StartupDetail } from "@/components/startup-detail";
import { CollectionButton } from "@/components/collection-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Rocket,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

interface Startup {
  id: string;
  name: string;
  website: string | null;
  description: string | null;
  founder: string | null;
  github: string | null;
  linkedin: string | null;
  twitter: string | null;
  logo: string | null;
  teamSize: number | null;
  foundedYear: number | null;
  location: string | null;
  techStack: string[];
  score: number;
  createdAt: string;
  sources: {
    id: string;
    platform: string;
    url: string;
    signalType: string;
    confidence: number;
    createdAt: string;
  }[];
  hiringSignals: {
    id: string;
    platform: string;
    role: string | null;
    message: string;
    url: string | null;
    location: string | null;
    remote: boolean;
    date: string;
    score: number;
  }[];
}

interface ApiResponse {
  startups: Startup[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function Dashboard() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRescoring, setIsRescoring] = useState(false);
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [searchParams, setSearchParams] = useState({
    search: "",
    location: "",
    remote: true,
    platform: "",
  });

  const fetchStartups = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
          sortBy: "score",
          order: "desc",
        });

        if (searchParams.search) params.set("search", searchParams.search);
        if (searchParams.platform) params.set("platform", searchParams.platform);
        if (searchParams.location) params.set("location", searchParams.location);
        if (searchParams.remote) params.set("remote", "true");

        const res = await fetch(`/api/startups?${params}`);
        const data: ApiResponse = await res.json();

        setStartups(data.startups || []);
        setPagination(
          data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 }
        );
      } catch (error) {
        console.error("Failed to fetch startups:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [searchParams]
  );

  useEffect(() => {
    fetchStartups();
  }, [fetchStartups]);

  const handleSearch = useCallback(
    (params: { search: string; location: string; remote: boolean; platform: string }) => {
      setSearchParams(params);
    },
    []
  );

  const handleRescore = async () => {
    setIsRescoring(true);
    try {
      await fetch("/api/scoring", { method: "POST" });
      await fetchStartups(pagination.page);
    } catch (error) {
      console.error("Rescore failed:", error);
    } finally {
      setIsRescoring(false);
    }
  };

  const handleStartupClick = (startup: Startup) => {
    setSelectedStartup(startup);
    setDetailOpen(true);
  };

  // Calculate stats
  const avgScore =
    startups.length > 0
      ? Math.round(
          startups.reduce((sum, s) => sum + s.score, 0) / startups.length
        )
      : 0;
  const highScoreCount = startups.filter((s) => s.score >= 75).length;
  const platformBreakdown = startups.reduce(
    (acc, s) => {
      for (const source of s.sources) {
        acc[source.platform] = (acc[source.platform] || 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-[var(--scout-gradient-start)] to-[var(--scout-gradient-end)] shadow-lg shadow-primary/20 animate-pulse-glow">
            <Rocket size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold gradient-text">
              Startup Scout AI
            </h1>
            <p className="text-sm text-muted-foreground">
              Discover startups actively hiring developers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            id="rescore-button"
            variant="outline"
            size="sm"
            onClick={handleRescore}
            disabled={isRescoring}
            className="border-border/50 hover:bg-accent"
          >
            {isRescoring ? (
              <Loader2 size={14} className="animate-spin mr-2" />
            ) : (
              <RefreshCw size={14} className="mr-2" />
            )}
            Re-score
          </Button>
          <CollectionButton onComplete={() => fetchStartups(1)} />
        </div>
      </header>

      {/* Search */}
      <section id="search-section" className="glass-card rounded-xl p-4">
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
      </section>

      {/* Stats */}
      <section id="stats-section">
        <StatsBar
          totalStartups={pagination.total}
          avgScore={avgScore}
          highScoreCount={highScoreCount}
          platformBreakdown={platformBreakdown}
        />
      </section>

      {/* Startup List */}
      <section id="startup-list" className="space-y-3">
        {isLoading ? (
          // Skeleton loading
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="glass-card rounded-xl p-5">
                <div className="flex gap-4">
                  <Skeleton className="w-12 h-12 rounded-lg shimmer" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-5 w-48 shimmer" />
                    <Skeleton className="h-4 w-full shimmer" />
                    <Skeleton className="h-4 w-3/4 shimmer" />
                    <div className="flex gap-2">
                      <Skeleton className="h-5 w-16 rounded-full shimmer" />
                      <Skeleton className="h-5 w-20 rounded-full shimmer" />
                      <Skeleton className="h-5 w-14 rounded-full shimmer" />
                    </div>
                  </div>
                  <Skeleton className="w-14 h-14 rounded-full shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : startups.length === 0 ? (
          // Empty state
          <div className="glass-card rounded-xl p-12 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
              <Rocket size={28} className="text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No startups found</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
              Click &ldquo;Collect Data&rdquo; to scan GitHub, Hacker News, DEV.to,
              RemoteOK, and Product Hunt for startups hiring developers.
            </p>
            <CollectionButton onComplete={() => fetchStartups(1)} />
          </div>
        ) : (
          // Startup cards
          <div className="stagger-children space-y-3">
            {startups.map((startup) => (
              <StartupCard
                key={startup.id}
                startup={startup}
                onClick={() => handleStartupClick(startup)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-4">
            <p className="text-sm text-muted-foreground">
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
              {pagination.total}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchStartups(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="border-border/50"
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="text-sm text-muted-foreground px-2">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchStartups(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="border-border/50"
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Startup Detail Sheet */}
      <StartupDetail
        startup={selectedStartup}
        open={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedStartup(null);
        }}
      />

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-muted-foreground border-t border-border/30">
        <p>
          Startup Scout AI — Data from GitHub, Hacker News, DEV.to, RemoteOK &
          Product Hunt
        </p>
        <p className="mt-1 opacity-60">
          All data is from public APIs · Zero cost · No scraping
        </p>
      </footer>
    </main>
  );
}
