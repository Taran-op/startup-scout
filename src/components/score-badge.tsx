"use client";

/**
 * ScoreBadge — Circular progress ring showing startup score 0-100
 * Color-coded: green (75+), yellow (50-74), red (<50)
 */

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function ScoreBadge({ score, size = "md", showLabel = false }: ScoreBadgeProps) {
  const clampedScore = Math.max(0, Math.min(100, score));

  const dimensions = {
    sm: { size: 40, stroke: 3, fontSize: "text-xs", radius: 16 },
    md: { size: 56, stroke: 4, fontSize: "text-sm", radius: 22 },
    lg: { size: 80, stroke: 5, fontSize: "text-lg", radius: 32 },
  };

  const dim = dimensions[size];
  const circumference = 2 * Math.PI * dim.radius;
  const offset = circumference - (clampedScore / 100) * circumference;

  const getScoreColor = () => {
    if (clampedScore >= 75) return { stroke: "var(--score-high)", class: "score-high" };
    if (clampedScore >= 50) return { stroke: "var(--score-medium)", class: "score-medium" };
    return { stroke: "var(--score-low)", class: "score-low" };
  };

  const getLabel = () => {
    if (clampedScore >= 75) return "High";
    if (clampedScore >= 50) return "Medium";
    return "Low";
  };

  const color = getScoreColor();

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: dim.size, height: dim.size }}>
        <svg
          width={dim.size}
          height={dim.size}
          viewBox={`0 0 ${dim.size} ${dim.size}`}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={dim.size / 2}
            cy={dim.size / 2}
            r={dim.radius}
            fill="none"
            stroke="oklch(0.2 0.01 270)"
            strokeWidth={dim.stroke}
          />
          {/* Progress circle */}
          <circle
            cx={dim.size / 2}
            cy={dim.size / 2}
            r={dim.radius}
            fill="none"
            stroke={color.stroke}
            strokeWidth={dim.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Score text */}
        <div
          className={`absolute inset-0 flex items-center justify-center font-bold ${dim.fontSize} ${color.class}`}
        >
          {clampedScore}
        </div>
      </div>
      {showLabel && (
        <span className={`text-xs font-medium ${color.class}`}>
          {getLabel()}
        </span>
      )}
    </div>
  );
}
