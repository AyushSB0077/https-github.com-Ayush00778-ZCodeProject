"use client";
import * as React from "react";
import { FileText, Download, Printer, CalendarDays, CheckCircle2, BookOpen, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store/engine";
import { subDays, startOfWeek, endOfWeek, formatISO, isSameDay } from "date-fns";

const date = (d: Date) => formatISO(d, { representation: "date" });

export default function WeeklyReportPage() {
  const store = useStore();
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const weekLabel = `${weekStart.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${weekEnd.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;

  const weekSessions = store.sessions.filter((s) => {
    const d = new Date(s.start);
    return d >= weekStart && d <= weekEnd;
  });

  const conducted = weekSessions.filter((s) => s.state === "completed");
  const topicsCovered = Array.from(new Set(conducted.map((s) => s.topic)));
  const classesCovered = Array.from(new Set(conducted.map((s) => `${s.classGrade}-${s.section}`))).sort();

  // attendance for the week
  let presentCount = 0;
  let totalStudents = 0;
  conducted.forEach((sess) => {
    const studs = store.students.filter((st) => st.classGrade === sess.classGrade && st.section === sess.section);
    totalStudents += studs.length;
    studs.forEach((st, idx) => { if (idx % 9 !== 0) presentCount++; });
  });
  const attRate = totalStudents === 0 ? 0 : Math.round((presentCount / totalStudents) * 100);

  // per-day breakdown
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dailyBreakdown = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + i);
    const daySess = weekSessions.filter((s) => isSameDay(new Date(s.start), day));
    const done = daySess.filter((s) => s.state === "completed").length;
    dailyBreakdown.push({ day: dayNames[i], date: date(day), total: daySess.length, done });
  }

  const handlePDF = () => {
    import("jspdf").then(({ default: jsPDF }) => {
      const doc = new jsPDF();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("AeroBay STEAM — Weekly Report", 14, 20);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(weekLabel, 14, 30);
      doc.setFont("helvetica", "bold");
      doc.text(`Sessions: ${conducted.length}/${weekSessions.length}`, 14, 42);
      doc.text(`Topics: ${topicsCovered.length}`, 14, 48);
      doc.text(`Classes: ${classesCovered.join(", ")}`, 14, 54);
      doc.text(`Attendance: ${attRate}%`, 14, 60);
      doc.save(`weekly-report-${date(weekStart)}.pdf`);
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Report"
        description={`Week of ${weekLabel} — automatically compiled.`}
        icon={<FileText className="h-5 w-5" />}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
            <Button className="gap-2" onClick={handlePDF}><Download className="h-4 w-4" /> Export PDF</Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Sessions This Week" value={`${conducted.length}/${weekSessions.length}`} icon={CalendarDays} />
        <StatCard label="Topics Covered" value={topicsCovered.length} icon={BookOpen} accent="text-success" />
        <StatCard label="Classes Covered" value={classesCovered.length} icon={Users} accent="text-brand-500" />
        <StatCard label="Attendance Rate" value={`${attRate}%`} icon={CheckCircle2} accent={attRate >= 80 ? "text-success" : "text-warning"} />
      </div>

      {/* Daily breakdown */}
      <Card>
        <CardHeader><CardTitle>Daily Breakdown</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {dailyBreakdown.filter((d) => d.total > 0).map((d) => (
              <div key={d.day} className="flex items-center gap-4 rounded-md border p-3">
                <div className="w-12 text-sm font-semibold tabular-nums">{d.day}</div>
                <div className="flex-1">
                  <Progress value={d.total === 0 ? 0 : (d.done / d.total) * 100} className="h-2" />
                </div>
                <span className="text-sm tabular-nums">{d.done}/{d.total}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Topics */}
      <Card>
        <CardHeader><CardTitle>Topics Covered</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {topicsCovered.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
          </div>
        </CardContent>
      </Card>

      {/* Classes */}
      <Card>
        <CardHeader><CardTitle>Classes Covered</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {classesCovered.map((c) => <Badge key={c}>{c}</Badge>)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
