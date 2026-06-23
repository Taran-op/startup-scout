"use client";

/**
 * CollectionButton — Trigger data collection with progress indicator
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, Radar, CheckCircle2, XCircle, Zap } from "lucide-react";

interface CollectionStats {
  platform: string;
  found: number;
  errors: number;
  duration: number;
}

interface CollectionResult {
  success: boolean;
  summary: {
    totalCollected: number;
    newStartups: number;
    updatedStartups: number;
  };
  stats: CollectionStats[];
}

interface CollectionButtonProps {
  onComplete?: () => void;
}

const platformIcons: Record<string, string> = {
  github: "🐙",
  hackernews: "🟠",
  devto: "📝",
  remoteok: "🌍",
  producthunt: "🚀",
};

export function CollectionButton({ onComplete }: CollectionButtonProps) {
  const [isCollecting, setIsCollecting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [result, setResult] = useState<CollectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCollect = async () => {
    setIsCollecting(true);
    setError(null);

    try {
      const response = await fetch("/api/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchTerms: ["frontend developer", "react", "hiring"],
          location: "India",
          remote: true,
          maxResults: 15,
        }),
      });

      if (!response.ok) throw new Error("Collection failed");

      const data = await response.json();
      setResult(data);
      setShowResults(true);
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setShowResults(true);
    } finally {
      setIsCollecting(false);
    }
  };

  return (
    <>
      <Button
        id="collect-button"
        onClick={handleCollect}
        disabled={isCollecting}
        className="bg-gradient-to-r from-[var(--scout-gradient-start)] to-[var(--scout-gradient-end)] hover:opacity-90 text-white font-medium shadow-lg shadow-primary/20 transition-all duration-200"
      >
        {isCollecting ? (
          <>
            <Loader2 size={16} className="animate-spin mr-2" />
            Scanning...
          </>
        ) : (
          <>
            <Radar size={16} className="mr-2" />
            Collect Data
          </>
        )}
      </Button>

      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-border/50 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {error ? (
                <>
                  <XCircle size={20} className="text-destructive" />
                  Collection Failed
                </>
              ) : (
                <>
                  <CheckCircle2
                    size={20}
                    className="text-[var(--score-high)]"
                  />
                  Collection Complete
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {error
                ? "Something went wrong during data collection."
                : "Here's what we found across all data sources."}
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          ) : result ? (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-primary">
                    {result.summary.totalCollected}
                  </div>
                  <div className="text-xs text-muted-foreground">Found</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-[var(--score-high)]">
                    {result.summary.newStartups}
                  </div>
                  <div className="text-xs text-muted-foreground">New</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-[var(--score-medium)]">
                    {result.summary.updatedStartups}
                  </div>
                  <div className="text-xs text-muted-foreground">Updated</div>
                </div>
              </div>

              {/* Per-platform stats */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Zap size={14} className="text-primary" />
                  Source Breakdown
                </h4>
                {result.stats.map((stat) => (
                  <div
                    key={stat.platform}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/30"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      <span>{platformIcons[stat.platform] || "📊"}</span>
                      <span className="capitalize">{stat.platform}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-xs">
                        {stat.found} found
                      </Badge>
                      {stat.errors > 0 && (
                        <Badge
                          variant="outline"
                          className="text-xs text-destructive border-destructive/30"
                        >
                          {stat.errors} errors
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {(stat.duration / 1000).toFixed(1)}s
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
