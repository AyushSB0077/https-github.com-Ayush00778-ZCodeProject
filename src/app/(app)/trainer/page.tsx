"use client";
import * as React from "react";
import { UserCog, CalendarCheck, FileText, Users, CheckCircle2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ProgressRing } from "@/components/shared/progress-ring";
import { useStore } from "@/lib/store/engine";
import { daysSince } from "@/lib/selectors";

export default function TrainerDashboardPage() {
  const trainers = useStore((s) => s.trainers);
  const sessions = useStore((s) => s.sessions);

  return (
    <div className="space-y-6">
      <PageHeader title="Trainer Dashboard" description="Trainer profiles, live counters and productivity metrics." icon={<UserCog className="h-5 w-5" />} />
      <div className="grid gap-6 lg:grid-cols-2">
        {trainers.map((t) => {
          const days = daysSince(t.joiningDate);
          const pct = t.sessionsAllotted === 0 ? 0 : Math.round((t.sessionsCompleted / t.sessionsAllotted) * 100);
          return (
            <Card key={t.id} className="overflow-hidden">
              <div className="bg-gradient-to-r from-brand-600 to-brand-800 px-5 py-4 text-white">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 border-2 border-white/30">
                    <AvatarFallback className="bg-white/20 text-white font-bold">{t.name.split(" ").map(w => w[0]).join("")}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-bold">{t.name}</p>
                    <p className="text-sm text-white/70">{t.email}</p>
                  </div>
                </div>
              </div>
              <CardContent className="pt-5 space-y-4">
                {/* Live counter */}
                <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 p-3">
                  <TrendingUp className="h-5 w-5 text-primary animate-pulse" />
                  <p className="text-sm font-medium">
                    Working with AeroBay for <span className="text-lg font-bold text-primary">{days}</span> days
                  </p>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Joined: {new Date(t.joiningDate).toLocaleDateString()}</span>
                  <Badge variant="secondary">{days} days</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{t.sessionsAllotted}</p>
                    <p className="text-xs text-muted-foreground">Sessions Allotted</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success">{t.sessionsCompleted}</p>
                    <p className="text-xs text-muted-foreground">Sessions Completed</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{t.attendanceTaken}</p>
                    <p className="text-xs text-muted-foreground">Attendance Taken</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{t.reportsSubmitted}</p>
                    <p className="text-xs text-muted-foreground">Reports Submitted</p>
                  </div>
                </div>
                <div className="flex justify-center">
                  <ProgressRing value={pct} label="completion" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
