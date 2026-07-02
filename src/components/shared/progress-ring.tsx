"use client";
import { cn } from "@/lib/utils";
import type { StatusLevel } from "@/lib/types";

const RING_COLOR: Record<StatusLevel, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

const levelFor = (value: number): StatusLevel =>
  value >= 100 ? "success" : value >= 50 ? "warning" : "danger";

/** Circular progress indicator with a centered percentage. */
export function ProgressRing({
  value,
  size = 92,
  strokeWidth = 9,
  level,
  label,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  level?: StatusLevel;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const resolvedLevel = level ?? levelFor(pct);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("fill-none transition-all duration-500", RING_COLOR[resolvedLevel], "stroke-current")}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-lg font-bold", RING_COLOR[resolvedLevel])}>{Math.round(pct)}%</span>
        {label && <span className="text-[10px] text-muted-foreground">{label}</span>}
      </div>
    </div>
  );
}
