"use client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Status, StatusLevel } from "@/lib/types";

const LEVEL_CLASSES: Record<StatusLevel, string> = {
  success: "bg-success/15 text-success border-success/30",
  warning: "bg-warning/15 text-warning border-warning/30",
  danger: "bg-danger/15 text-danger border-danger/30",
};

const DOT_CLASSES: Record<StatusLevel, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** GREEN / YELLOW / RED status pill with a colored dot — used everywhere. */
export function StatusBadge({
  status,
  className,
}: {
  status: Status;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 font-semibold capitalize",
        LEVEL_CLASSES[status.level],
        status.level === "warning" && "animate-pulse-ring",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", DOT_CLASSES[status.level])} />
      {status.label}
    </Badge>
  );
}
