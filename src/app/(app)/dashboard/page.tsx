"use client";
import {
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  Loader2,
  PlayCircle,
  TrendingUp,
  GraduationCap,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ProgressRing } from "@/components/shared/progress-ring";
import { useStore } from "@/lib/store/engine";
import { useAuth } from "@/components/providers/auth-provider";
import {
  todaysSessions,
  ongoingSession,
  nextSession,
  previousSession,
  sessionStats,
  curriculumCompletion,
} from "@/lib/selectors";
import { sessionStatus } from "@/lib/status";

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SessionCard({
  label,
  session,
  empty,
  icon,
}: {
  label: string;
  session?: import("@/lib/types").Session;
  empty: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className={session ? "border-l-4 border-l-primary" : ""}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {icon}
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {session ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold">
                Class {session.classGrade}-{session.section}
              </p>
              <StatusBadge status={sessionStatus(session.state)} />
            </div>
            <p className="text-sm">{session.activity}</p>
            <p className="text-xs text-muted-foreground">{session.topic}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {timeOf(session.start)} · {session.durationMin} min
              {session.room ? ` · ${session.room}` : ""}
            </div>
          </div>
        ) : (
          <p className="py-4 text-sm text-muted-foreground">{empty}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const store = useStore();
  const { user } = useAuth();

  const isTrainer = user?.role === "trainer";
  const trainerId = user?.trainerId;

  const stats = isTrainer && trainerId
    ? sessionStats(store, trainerId)
    : sessionStats(store);

  const today = todaysSessions(store);
  const ongoing = ongoingSession(store);
  const next = nextSession(store);
  const prev = previousSession(store);
  const completion = curriculumCompletion(store);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"} 👋`}
        description="Here's your STEAM programme at a glance."
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Sessions Allotted"
          value={stats.allotted}
          icon={CalendarClock}
          hint={isTrainer ? "Your allocation" : "Across all trainers"}
        />
        <StatCard
          label="Total Sessions Conducted"
          value={stats.conducted}
          icon={CheckCircle2}
          accent="text-success"
          hint="Marked complete"
        />
        <StatCard
          label="Today's Sessions"
          value={today.length}
          icon={Clock}
          accent="text-warning"
          hint={`${today.filter((t) => t.state === "completed").length} done`}
        />
        <StatCard
          label="Curriculum Completion"
          value={`${completion}%`}
          icon={GraduationCap}
          accent="text-primary"
          hint="Activities fully delivered"
        />
      </div>

      {/* Spotlight row: ongoing / next / previous + completion ring */}
      <div className="grid gap-4 lg:grid-cols-4">
        <SessionCard
          label="Ongoing Session"
          icon={<Loader2 className="h-4 w-4 animate-spin text-warning" />}
          session={ongoing}
          empty="No session in progress right now."
        />
        <SessionCard
          label="Next Session"
          icon={<PlayCircle className="h-4 w-4 text-primary" />}
          session={next}
          empty="No more sessions scheduled today."
        />
        <SessionCard
          label="Previous Session"
          icon={<CircleDashed className="h-4 w-4 text-success" />}
          session={prev}
          empty="No session completed today yet."
        />
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <TrendingUp className="h-4 w-4" /> Completion
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-2">
            <ProgressRing value={stats.completion} label="sessions" />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {stats.conducted} of {stats.allotted} sessions delivered
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Today's schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" /> Today's Schedule
            </span>
            <Badge variant="secondary">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {today.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No sessions scheduled today.
            </p>
          ) : (
            <div className="space-y-2">
              {today.map((s) => {
                const st = sessionStatus(s.state);
                return (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
                  >
                    <div className="flex w-16 flex-col">
                      <span className="text-sm font-bold tabular-nums">{timeOf(s.start)}</span>
                      <span className="text-[10px] text-muted-foreground">{s.durationMin}m</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        Class {s.classGrade}-{s.section} · {s.activity}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{s.topic}</p>
                    </div>
                    <StatusBadge status={st} />
                    {s.state === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => store.startSession(s.id)}
                      >
                        Start
                      </Button>
                    )}
                    {(s.state === "pending" || s.state === "in_progress") && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => store.completeSession(s.id)}
                      >
                        Mark complete
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
