"use client";
import { Eye, GraduationCap, Users, BookOpen, Boxes, UserCog, TrendingUp, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store/engine";
import { sessionStats } from "@/lib/selectors";
import { curriculumStatus, curriculumProgress } from "@/lib/status";
import { useAuth } from "@/components/providers/auth-provider";

export default function PrincipalPage() {
  const store = useStore();
  const { user } = useAuth();
  const stats = sessionStats(store);

  const curItems = store.curriculum.map((c) => ({ ...c, status: curriculumStatus(c), progress: curriculumProgress(c) }));
  const curDone = curItems.filter((c) => c.status.level === "success").length;
  const completion = curItems.length === 0 ? 0 : Math.round((curDone / curItems.length) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Principal Dashboard"
        description="School-wide, read-only overview of the STEAM programme."
        icon={<Eye className="h-5 w-5" />}
        actions={
          <Badge variant="secondary" className="gap-1.5"><Lock className="h-3 w-3" /> Read-only</Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Sessions" value={stats.allotted} icon={GraduationCap} hint={`${stats.conducted} conducted`} />
        <StatCard label="Active Classes" value={Array.from(new Set(store.curriculum.map((c) => `${c.classGrade}-${c.section}`))).length} icon={Users} />
        <StatCard label="Curriculum Done" value={`${completion}%`} icon={BookOpen} accent="text-brand-500" hint={`${curDone}/${curItems.length} activities`} />
        <StatCard label="Trainers" value={store.trainers.length} icon={UserCog} accent="text-warning" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Completion ring */}
        <Card>
          <CardHeader><CardTitle className="text-base">Programme Completion</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-4">
            <ProgressRing value={stats.completion} label="sessions" />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {stats.conducted} of {stats.allotted} sessions
            </p>
          </CardContent>
        </Card>

        {/* Curriculum overview */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Curriculum Progress by Class</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {Array.from(new Set(store.curriculum.map((c) => c.classGrade))).sort().map((grade) => {
              const items = curItems.filter((c) => c.classGrade === grade);
              const conducted = items.reduce((a, c) => a + c.sessionsConducted, 0);
              const allocated = items.reduce((a, c) => a + c.sessionsAllocated, 0);
              const pct = allocated === 0 ? 0 : Math.round((conducted / allocated) * 100);
              return (
                <div key={grade} className="flex items-center gap-3">
                  <span className="w-14 text-sm font-medium">Class {grade}</span>
                  <Progress value={pct} className="flex-1 h-2" />
                  <span className="w-12 text-right text-xs tabular-nums text-muted-foreground">{pct}%</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Trainer performance */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><UserCog className="h-4 w-4" /> Trainer Performance</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {store.trainers.map((t) => {
            const pct = t.sessionsAllotted === 0 ? 0 : Math.round((t.sessionsCompleted / t.sessionsAllotted) * 100);
            return (
              <div key={t.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{t.name}</p>
                  <Badge variant={pct >= 70 ? "success" : pct >= 50 ? "warning" : "danger"}>{pct}%</Badge>
                </div>
                <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                  <p>Sessions: {t.sessionsCompleted}/{t.sessionsAllotted}</p>
                  <p>Attendance: {t.attendanceTaken}</p>
                  <p>Reports: {t.reportsSubmitted}</p>
                </div>
                <Progress value={pct} className="mt-2 h-1.5" />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Inventory snapshot */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Boxes className="h-4 w-4" /> Inventory Snapshot</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-success/10 p-3">
              <p className="text-2xl font-bold text-success">{store.inventory.filter((i) => i.quantity > i.reorderLevel).length}</p>
              <p className="text-xs text-muted-foreground">Available</p>
            </div>
            <div className="rounded-lg bg-warning/10 p-3">
              <p className="text-2xl font-bold text-warning">{store.inventory.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length}</p>
              <p className="text-xs text-muted-foreground">Low Stock</p>
            </div>
            <div className="rounded-lg bg-danger/10 p-3">
              <p className="text-2xl font-bold text-danger">{store.inventory.filter((i) => i.quantity <= 0).length}</p>
              <p className="text-xs text-muted-foreground">Out of Stock</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
