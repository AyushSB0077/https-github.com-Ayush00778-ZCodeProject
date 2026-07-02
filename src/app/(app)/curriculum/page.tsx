"use client";
import * as React from "react";
import {
  BookOpen,
  ChevronRight,
  ChevronDown,
  FileText,
  Presentation,
  ClipboardCheck,
  Plus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStore } from "@/lib/store/engine";
import { curriculumStatus, curriculumProgress } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { StatusLevel } from "@/lib/types";

const PROGRESS_INDICATOR: Record<StatusLevel, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

function ClassNode({ grade }: { grade: string }) {
  const store = useStore();
  const items = store.curriculum.filter((c) => c.classGrade === grade);
  const [expanded, setExpanded] = React.useState(true);

  const conducted = items.reduce((a, c) => a + c.sessionsConducted, 0);
  const allocated = items.reduce((a, c) => a + c.sessionsAllocated, 0);

  return (
    <Card>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
          {grade}
        </div>
        <div className="flex-1">
          <p className="font-semibold">Class {grade}</p>
          <p className="text-xs text-muted-foreground">
            {items.length} activities · {conducted}/{allocated} sessions conducted
          </p>
        </div>
        {expanded ? (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <CardContent className="pt-0">
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Activity</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead className="hidden md:table-cell">Learning Outcome</TableHead>
                  <TableHead className="text-center">PPT</TableHead>
                  <TableHead className="text-center">Worksheet</TableHead>
                  <TableHead className="text-center">Allocated</TableHead>
                  <TableHead className="text-center">Conducted</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((c) => {
                  const status = curriculumStatus(c);
                  const progress = curriculumProgress(c);
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.activity}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.topic}</TableCell>
                      <TableCell className="hidden max-w-[220px] text-xs text-muted-foreground md:table-cell">
                        {c.learningOutcome}
                      </TableCell>
                      <TableCell className="text-center">
                        <Presentation className="mx-auto h-4 w-4 text-muted-foreground" />
                      </TableCell>
                      <TableCell className="text-center">
                        <ClipboardCheck className="mx-auto h-4 w-4 text-muted-foreground" />
                      </TableCell>
                      <TableCell className="text-center font-semibold">{c.sessionsAllocated}</TableCell>
                      <TableCell className="text-center">
                        <span className={cn("font-bold", status.level === "danger" && "text-danger")}>
                          {c.sessionsConducted}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={progress}
                            indicatorClassName={PROGRESS_INDICATOR[status.level]}
                            className="w-20"
                          />
                          <span className="w-9 text-xs tabular-nums text-muted-foreground">{progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={status} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function CurriculumPage() {
  const store = useStore();
  const grades = Array.from(new Set(store.curriculum.map((c) => c.classGrade))).sort();

  const totalAllocated = store.curriculum.reduce((a, c) => a + c.sessionsAllocated, 0);
  const totalConducted = store.curriculum.reduce((a, c) => a + c.sessionsConducted, 0);
  const onTrack = store.curriculum.filter((c) => curriculumStatus(c).level === "success").length;
  const exceeded = store.curriculum.filter((c) => curriculumStatus(c).level === "danger").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Curriculum Tracker"
        description="Class → Activity → Topic with live allocated-vs-conducted status."
        icon={<BookOpen className="h-5 w-5" />}
        actions={
          <Badge variant="secondary" className="gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            {totalConducted}/{totalAllocated} sessions
          </Badge>
        }
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-4 rounded-lg border bg-muted/30 p-3 text-xs">
        <span className="font-medium">Status rules:</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> conducted = allocated (on track)</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warning" /> conducted &lt; allocated (in progress)</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-danger" /> conducted &gt; allocated (exceeded)</span>
        <span className="ml-auto text-muted-foreground">
          {onTrack} on track · {exceeded} exceeded
        </span>
      </div>

      {/* Tip about live sync */}
      <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
        <Plus className="h-4 w-4 text-primary" />
        <span className="text-muted-foreground">
          <span className="font-medium text-foreground">Live sync:</span> marking a session complete on the
          Dashboard or Attendance automatically increments “Conducted” here in real time.
        </span>
      </div>

      <div className="space-y-4">
        {grades.map((g) => (
          <ClassNode key={g} grade={g} />
        ))}
      </div>
    </div>
  );
}
