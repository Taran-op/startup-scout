"use client";

/**
 * StatsBar — Animated counters showing key metrics
 */

import { Rocket, TrendingUp, Sparkles, Building2 } from "lucide-react";

interface StatsBarProps {
  totalStartups: number;
  avgScore: number;
  highScoreCount: number;
  platformBreakdown: Record<string, number>;
}

export function StatsBar({
  totalStartups,
  avgScore,
  highScoreCount,
  platformBreakdown,
}: StatsBarProps) {
  const stats = [
    {
      label: "Startups Found",
      value: totalStartups,
      icon: Building2,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Avg Score",
      value: avgScore,
      suffix: "/100",
      icon: TrendingUp,
      color: "text-[var(--score-high)]",
      bgColor: "score-high-bg",
    },
    {
      label: "High Potential",
      value: highScoreCount,
      icon: Sparkles,
      color: "text-[var(--score-medium)]",
      bgColor: "score-medium-bg",
    },
    {
      label: "Data Sources",
      value: Object.keys(platformBreakdown).length,
      icon: Rocket,
      color: "text-[var(--chart-4)]",
      bgColor: "bg-[var(--chart-4)]/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="glass-card rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <div className={`p-2 rounded-lg ${stat.bgColor}`}>
            <stat.icon size={18} className={stat.color} />
          </div>
          <div>
            <div className={`text-xl font-bold ${stat.color}`}>
              {stat.value}
              {stat.suffix && (
                <span className="text-xs text-muted-foreground font-normal">
                  {stat.suffix}
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
