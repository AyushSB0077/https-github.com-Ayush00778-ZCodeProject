"use client";
import { ClipboardList, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store/engine";
import { sessionStatus } from "@/lib/status";
import * as React from "react";

export default function ActivityTrackerPage() {
  const store = useStore();
  const log = store.activityLog;
  const trainers = store.trainers;
  const [search, setSearch] = React.useState("");

  const filtered = log.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return r.topic.toLowerCase().includes(q) || r.classGrade.includes(q) || trainers.find(t => t.id === r.trainerId)?.name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Daily Activity Tracker" description="Searchable and filterable activity log." icon={<ClipboardList className="h-5 w-5" />} />
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search by topic, class, trainer…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>
      <Card>
        <CardContent className="pt-4 overflow-x-auto scrollbar-thin">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-12">S.No</TableHead><TableHead>Trainer</TableHead><TableHead>Date</TableHead><TableHead>Class</TableHead><TableHead>Topic</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Kit</TableHead><TableHead className="hidden md:table-cell">Materials</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => {
                const tName = trainers.find((t) => t.id === r.trainerId)?.name ?? "—";
                return (
                  <TableRow key={r.id}>
                    <TableCell className="tabular-nums text-muted-foreground">{r.serialNumber}</TableCell>
                    <TableCell className="font-medium">{tName}</TableCell>
                    <TableCell className="text-xs tabular-nums">{r.date}</TableCell>
                    <TableCell>{r.classGrade}-{r.section}</TableCell>
                    <TableCell className="max-w-[180px] truncate text-sm">{r.topic}</TableCell>
                    <TableCell><StatusBadge status={sessionStatus(r.sessionStatus)} /></TableCell>
                    <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{r.kitTakeaway ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{r.materialsRequired ?? "—"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
