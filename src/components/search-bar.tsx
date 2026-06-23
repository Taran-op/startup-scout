"use client";

/**
 * SearchBar — Role input, location filter, remote toggle
 * Debounced search with animated input
 */

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Wifi, X, SlidersHorizontal } from "lucide-react";

interface SearchBarProps {
  onSearch: (params: {
    search: string;
    location: string;
    remote: boolean;
    platform: string;
  }) => void;
  isLoading?: boolean;
}

const PLATFORMS = [
  { value: "", label: "All Sources" },
  { value: "github", label: "GitHub" },
  { value: "hackernews", label: "Hacker News" },
  { value: "devto", label: "DEV.to" },
  { value: "remoteok", label: "RemoteOK" },
  { value: "producthunt", label: "Product Hunt" },
];

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [search, setSearch] = useState("Frontend Developer");
  const [location, setLocation] = useState("India");
  const [remote, setRemote] = useState(true);
  const [platform, setPlatform] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Debounced search
  const debouncedSearch = useCallback(
    (() => {
      let timer: NodeJS.Timeout;
      return (params: { search: string; location: string; remote: boolean; platform: string }) => {
        clearTimeout(timer);
        timer = setTimeout(() => onSearch(params), 400);
      };
    })(),
    [onSearch]
  );

  useEffect(() => {
    debouncedSearch({ search, location, remote, platform });
  }, [search, location, remote, platform, debouncedSearch]);

  return (
    <div className="space-y-3">
      {/* Main search row */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <Input
            id="search-input"
            placeholder="Search role, startup, or technology..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11 bg-[var(--scout-surface)] border-border/50 focus:border-primary/50 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="relative w-48">
          <MapPin
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={16}
          />
          <Input
            id="location-input"
            placeholder="Location..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="pl-9 h-11 bg-[var(--scout-surface)] border-border/50 focus:border-primary/50 transition-colors"
          />
        </div>

        <button
          id="remote-toggle"
          onClick={() => setRemote(!remote)}
          className={`flex items-center gap-2 h-11 px-4 rounded-lg border transition-all duration-200 font-medium text-sm whitespace-nowrap ${
            remote
              ? "bg-primary/15 border-primary/40 text-primary"
              : "bg-[var(--scout-surface)] border-border/50 text-muted-foreground hover:border-border"
          }`}
        >
          <Wifi size={16} />
          Remote
        </button>

        <button
          id="filters-toggle"
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 h-11 px-4 rounded-lg border transition-all duration-200 text-sm ${
            showFilters
              ? "bg-accent border-border text-foreground"
              : "bg-[var(--scout-surface)] border-border/50 text-muted-foreground hover:border-border"
          }`}
        >
          <SlidersHorizontal size={16} />
        </button>
      </div>

      {/* Filter chips row */}
      {showFilters && (
        <div className="flex gap-2 items-center animate-fade-in-up">
          <span className="text-xs text-muted-foreground font-medium mr-1">Source:</span>
          {PLATFORMS.map((p) => (
            <Badge
              key={p.value}
              variant={platform === p.value ? "default" : "outline"}
              className={`cursor-pointer transition-all duration-200 ${
                platform === p.value
                  ? "bg-primary/20 text-primary border-primary/40 hover:bg-primary/30"
                  : "hover:bg-accent"
              }`}
              onClick={() => setPlatform(p.value)}
            >
              {p.label}
            </Badge>
          ))}
        </div>
      )}

      {/* Loading indicator */}
      {isLoading && (
        <div className="h-0.5 w-full rounded-full overflow-hidden">
          <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary/0 via-primary to-primary/0 animate-[shimmer_1s_ease-in-out_infinite]" 
               style={{ backgroundSize: '200% 100%', animation: 'shimmer 1s ease-in-out infinite' }} />
        </div>
      )}
    </div>
  );
}
