"use client";
import { Gauge, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store/engine";
import { periodStatus } from "@/lib/status";
import { cn } from "@/lib/utils";

export default function PeriodsPage() {
  const store = useStore();
  const sessions = store.sessions;
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const todaySess = sessions.filter((s) => s.start.slice(0, 10) === todayStr);
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay() + 1);
  const weekSess = sessions.filter((s) => { const d = new Date(s.start); return d >= weekStart && d <= now; });
  const monthSess = sessions.filter((s) => { const d = new Date(s.start); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });

  const ranges = [
    { label: "Today", data: todaySess },
    { label: "This Week", data: weekSess },
    { label: "This Month", data: monthSess },
  ] as const;

  return (
    <div className="space-y-6">
      <PageHeader title="Period Tracker" description="Allotted vs conducted — daily, weekly, monthly." icon={<Gauge className="h-5 w-5" />} />
      <div className="grid gap-4 sm:grid-cols-3">
        {ranges.map(({ label, data }) => {
          const allotted = data.length;
          const conducted = data.filter((s) => s.state === "completed").length;
          const st = periodStatus(allotted, conducted);
          const pct = allotted === 0 ? 0 : Math.round((conducted / allotted) * 100);
          return (
            <Card key={label}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-base"><CalendarDays className="h-4 w-4" /> {label}</span>
                  <Badge variant={st.level === "success" ? "success" : st.level === "warning" ? "warning" : "danger"}>
                    {st.label}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-3">
                  <span className={cn("text-3xl font-bold", st.level === "success" ? "text-success" : st.level === "warning" ? "text-warning" : "text-danger")}>
                    {conducted}
                  </span>
                  <span className="text-lg text-muted-foreground"> / {allotted}</span>
                </div>
                <Progress value={pct} className="h-2" />
                <p className="mt-1 text-center text-xs text-muted-foreground">{pct}% complete</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card className="border-dashed bg-muted/30">
        <CardContent className="p-4 text-center text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Status rules:</span>{" "}
          <span className="text-success font-medium">GREEN</span> = on schedule ·{" "}
          <span className="text-warning font-medium">YELLOW</span> = behind ·{" "}
          <span className="text-danger font-medium">RED</span> = exceeded allocation
        </CardContent>
      </Card>
    </div>
  );
}
