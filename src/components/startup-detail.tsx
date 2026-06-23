"use client";

/**
 * StartupDetail — Sheet/dialog showing full startup information
 * Tabs: Overview | Hiring Signals | Sources
 */

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScoreBadge } from "./score-badge";
import {
  Globe,
  GitBranch as Github,
  MapPin,
  Users,
  Calendar,
  ExternalLink,
  Briefcase,
  Radio,
  Link2,
  Wifi,
} from "lucide-react";

interface StartupDetailProps {
  startup: {
    id: string;
    name: string;
    website?: string | null;
    description?: string | null;
    founder?: string | null;
    github?: string | null;
    linkedin?: string | null;
    twitter?: string | null;
    logo?: string | null;
    teamSize?: number | null;
    foundedYear?: number | null;
    location?: string | null;
    techStack: string[];
    score: number;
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
      role?: string | null;
      message: string;
      url?: string | null;
      location?: string | null;
      remote: boolean;
      date: string;
      score: number;
    }[];
  } | null;
  open: boolean;
  onClose: () => void;
}

const platformLabels: Record<string, string> = {
  github: "GitHub",
  hackernews: "Hacker News",
  devto: "DEV.to",
  remoteok: "RemoteOK",
  producthunt: "Product Hunt",
  manual: "Manual",
};

const signalTypeLabels: Record<string, string> = {
  hiring_post: "Hiring Post",
  repo_activity: "Repo Activity",
  product_launch: "Product Launch",
  job_listing: "Job Listing",
  article: "Article",
};

export function StartupDetail({ startup, open, onClose }: StartupDetailProps) {
  if (!startup) return null;

  const scoreLabel =
    startup.score >= 75 ? "High" : startup.score >= 50 ? "Medium" : "Low";
  const scoreColorClass =
    startup.score >= 75
      ? "score-high"
      : startup.score >= 50
        ? "score-medium"
        : "score-low";

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        className="w-full sm:max-w-lg overflow-y-auto bg-background/95 backdrop-blur-xl border-border/50"
        side="right"
      >
        <SheetHeader className="pb-4">
          <div className="flex items-start gap-4">
            {startup.logo ? (
              <img
                src={startup.logo}
                alt={`${startup.name} logo`}
                className="w-14 h-14 rounded-xl object-cover bg-muted flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0">
                <span className="text-2xl font-bold text-primary">
                  {startup.name.charAt(0)}
                </span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-xl">{startup.name}</SheetTitle>
              {startup.founder && (
                <p className="text-sm text-muted-foreground mt-0.5">
                  Founded by {startup.founder}
                </p>
              )}
            </div>
            <ScoreBadge score={startup.score} size="lg" showLabel />
          </div>
        </SheetHeader>

        <Separator className="mb-4" />

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="w-full bg-muted/50">
            <TabsTrigger value="overview" className="flex-1">
              Overview
            </TabsTrigger>
            <TabsTrigger value="signals" className="flex-1">
              Hiring ({startup.hiringSignals.length})
            </TabsTrigger>
            <TabsTrigger value="sources" className="flex-1">
              Sources ({startup.sources.length})
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            {/* Score summary */}
            <div className={`glass-card rounded-lg p-4 ${scoreColorClass === "score-high" ? "score-high-bg" : scoreColorClass === "score-medium" ? "score-medium-bg" : "score-low-bg"}`}>
              <div className={`text-sm font-semibold ${scoreColorClass}`}>
                {startup.score}/100 — {scoreLabel} Hiring Probability
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Based on {startup.sources.length} data sources and{" "}
                {startup.hiringSignals.length} hiring signals
              </p>
            </div>

            {/* Description */}
            {startup.description && (
              <div>
                <h4 className="text-sm font-medium mb-1.5 text-foreground">
                  About
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {startup.description}
                </p>
              </div>
            )}

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              {startup.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin size={14} className="text-muted-foreground" />
                  <span>{startup.location}</span>
                </div>
              )}
              {startup.teamSize && (
                <div className="flex items-center gap-2 text-sm">
                  <Users size={14} className="text-muted-foreground" />
                  <span>{startup.teamSize} people</span>
                </div>
              )}
              {startup.foundedYear && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={14} className="text-muted-foreground" />
                  <span>Founded {startup.foundedYear}</span>
                </div>
              )}
            </div>

            {/* Links */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Links</h4>
              <div className="flex flex-wrap gap-2">
                {startup.website && (
                  <a
                    href={startup.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/80 transition-colors"
                  >
                    <Globe size={14} />
                    Website
                    <ExternalLink size={12} />
                  </a>
                )}
                {startup.github && (
                  <a
                    href={startup.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/80 transition-colors"
                  >
                    <Github size={14} />
                    GitHub
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>

            {/* Tech Stack */}
            {startup.techStack.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 text-foreground">
                  Tech Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {startup.techStack.map((tech) => (
                    <Badge
                      key={tech}
                      variant="outline"
                      className="bg-accent/50"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Hiring Signals Tab */}
          <TabsContent value="signals" className="space-y-3 mt-4">
            {startup.hiringSignals.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No hiring signals detected yet.
              </p>
            ) : (
              startup.hiringSignals.map((signal) => (
                <div
                  key={signal.id}
                  className="glass-card rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Briefcase size={14} className="text-primary" />
                      <span className="text-sm font-medium">
                        {signal.role || "Developer"}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] platform-${signal.platform}`}
                    >
                      {platformLabels[signal.platform] || signal.platform}
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {signal.message}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {signal.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={10} />
                        {signal.location}
                      </span>
                    )}
                    {signal.remote && (
                      <span className="flex items-center gap-1 text-primary">
                        <Wifi size={10} />
                        Remote
                      </span>
                    )}
                    <span>
                      {new Date(signal.date).toLocaleDateString()}
                    </span>
                  </div>

                  {signal.url && (
                    <a
                      href={signal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      View original
                      <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              ))
            )}
          </TabsContent>

          {/* Sources Tab */}
          <TabsContent value="sources" className="space-y-3 mt-4">
            {startup.sources.map((source) => (
              <div
                key={source.id}
                className="glass-card rounded-lg p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={`platform-${source.platform}`}
                  >
                    {platformLabels[source.platform] || source.platform}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {signalTypeLabels[source.signalType] || source.signalType}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Radio size={10} />
                    Confidence: {Math.round(source.confidence * 100)}%
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(source.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline flex items-center gap-1 truncate"
                >
                  <Link2 size={10} className="flex-shrink-0" />
                  <span className="truncate">{source.url}</span>
                  <ExternalLink size={10} className="flex-shrink-0" />
                </a>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
