"use client";

/**
 * StartupCard — Glassmorphic card displaying startup summary
 * Hover animation with glow, score badge, source pills
 */

import { Badge } from "@/components/ui/badge";
import { ScoreBadge } from "./score-badge";
import {
  Globe,
  GitBranch as Github,
  MapPin,
  Users,
  Calendar,
  ExternalLink,
} from "lucide-react";

interface StartupCardProps {
  startup: {
    id: string;
    name: string;
    website?: string | null;
    description?: string | null;
    founder?: string | null;
    github?: string | null;
    logo?: string | null;
    teamSize?: number | null;
    foundedYear?: number | null;
    location?: string | null;
    techStack: string[];
    score: number;
    sources: { platform: string; url: string }[];
    hiringSignals: {
      role?: string | null;
      message: string;
      remote: boolean;
      platform: string;
    }[];
  };
  onClick?: () => void;
}

const platformLabels: Record<string, string> = {
  github: "GitHub",
  hackernews: "Hacker News",
  devto: "DEV.to",
  remoteok: "RemoteOK",
  producthunt: "Product Hunt",
  manual: "Manual",
};

export function StartupCard({ startup, onClick }: StartupCardProps) {
  const primarySignal = startup.hiringSignals[0];
  const uniquePlatforms = [...new Set(startup.sources.map((s) => s.platform))];
  const isRemote = startup.hiringSignals.some((s) => s.remote);

  return (
    <div
      id={`startup-card-${startup.id}`}
      onClick={onClick}
      className="glass-card rounded-xl p-5 cursor-pointer group relative overflow-hidden"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
    >
      {/* Gradient accent line at top */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="flex gap-4">
        {/* Logo */}
        <div className="flex-shrink-0">
          {startup.logo ? (
            <img
              src={startup.logo}
              alt={`${startup.name} logo`}
              className="w-12 h-12 rounded-lg object-cover bg-muted"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="text-lg font-bold text-primary">
                {startup.name.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate text-lg">
                {startup.name}
              </h3>
              {startup.founder && (
                <p className="text-sm text-muted-foreground">
                  by {startup.founder}
                </p>
              )}
            </div>
            <ScoreBadge score={startup.score} size="md" showLabel />
          </div>

          {/* Description */}
          {startup.description && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
              {startup.description}
            </p>
          )}

          {/* Hiring signal */}
          {primarySignal && (
            <div className="mt-3 flex items-center gap-2">
              <Badge
                variant="outline"
                className="score-high-bg score-high border-[var(--score-high)]/30 text-xs"
              >
                🔥 Hiring: {primarySignal.role || "Developer"}
              </Badge>
              {isRemote && (
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/30 text-xs"
                >
                  Remote
                </Badge>
              )}
            </div>
          )}

          {/* Meta info row */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {startup.location && (
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                {startup.location}
              </span>
            )}
            {startup.teamSize && (
              <span className="flex items-center gap-1">
                <Users size={12} />
                {startup.teamSize} people
              </span>
            )}
            {startup.foundedYear && (
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                Founded {startup.foundedYear}
              </span>
            )}
            {startup.website && (
              <a
                href={startup.website}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 hover:text-primary transition-colors"
              >
                <Globe size={12} />
                Website
                <ExternalLink size={10} />
              </a>
            )}
            {startup.github && (
              <a
                href={startup.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <Github size={12} />
                GitHub
                <ExternalLink size={10} />
              </a>
            )}
          </div>

          {/* Platform + Tech badges */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {uniquePlatforms.map((p) => (
              <Badge
                key={p}
                variant="outline"
                className={`text-[10px] px-2 py-0 platform-${p}`}
              >
                {platformLabels[p] || p}
              </Badge>
            ))}
            {startup.techStack.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="outline"
                className="text-[10px] px-2 py-0 bg-accent/50"
              >
                {tech}
              </Badge>
            ))}
            {startup.techStack.length > 4 && (
              <Badge
                variant="outline"
                className="text-[10px] px-2 py-0 bg-accent/50"
              >
                +{startup.techStack.length - 4}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
