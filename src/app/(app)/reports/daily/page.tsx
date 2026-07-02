"use client";
import * as React from "react";
import {
  FileText,
  Download,
  Printer,
  CalendarDays,
  CheckCircle2,
  BookOpen,
  User,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { useStore } from "@/lib/store/engine";
import { sessionStatus } from "@/lib/status";
import type { Session } from "@/lib/types";

function dateStr(d: Date) {
  return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function timeStr(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export default function DailyReportPage() {
  const store = useStore();
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const todaySessions = store.sessions.filter(
    (s) => s.start.slice(0, 10) === todayStr
  );

  const allotted = todaySessions.length;
  const conducted = todaySessions.filter((s) => s.state === "completed");
  const missed = todaySessions.filter((s) => s.state === "missed");

  // derive activities, learning outcomes
  const activities = Array.from(new Set(conducted.map((s) => s.activity)));
  const outcomes = store.curriculum
    .filter((c) => conducted.some((s) => s.activity === c.activity && s.classGrade === c.classGrade))
    .map((c) => c.learningOutcome)
    .filter((v, i, a) => a.indexOf(v) === i);

  const trainer = store.trainers.find((t) => t.id === store.currentTrainerId);

  const handlePDF = () => {
    // Client-side PDF export using jsPDF
    import("jspdf").then(({ default: jsPDF }) => {
      const doc = new jsPDF();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("AeroBay STEAM — Daily Report", 14, 20);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(dateStr(today), 14, 30);
      doc.text(`Trainer: ${trainer?.name ?? "—"}`, 14, 36);

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Summary", 14, 50);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Classes Allotted: ${allotted}`, 14, 58);
      doc.text(`Classes Conducted: ${conducted.length}`, 14, 64);
      doc.text(`Classes Missed: ${missed.length}`, 14, 70);

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Activities Conducted", 14, 84);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      activities.forEach((a, i) => doc.text(`• ${a}`, 14, 92 + i * 6));

      const loStart = 92 + activities.length * 6 + 6;
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Learning Outcomes", 14, loStart);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      outcomes.slice(0, 5).forEach((o, i) => doc.text(`• ${o}`, 14, loStart + 8 + i * 6));

      doc.save(`daily-report-${todayStr}.pdf`);
    });
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Report"
        description="Auto-compiled from attendance, timetable & session data."
        icon={<FileText className="h-5 w-5" />}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handlePrint}>
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button className="gap-2" onClick={handlePDF}>
              <Download className="h-4 w-4" /> Export PDF
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Classes Allotted" value={allotted} icon={CalendarDays} />
        <StatCard label="Classes Conducted" value={conducted.length} icon={CheckCircle2} accent="text-success" />
        <StatCard label="Classes Missed" value={missed.length} icon={FileText} accent="text-danger" />
      </div>

      {/* Report body — exactly as spec: greeting, date, summary */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Report — {dateStr(today)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted/40 p-4">
            <p className="text-sm font-medium">Good Afternoon Sir/Ma&apos;am,</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Please find below today&apos;s STEAM session summary for {trainer?.name ?? "—"}.
            </p>
          </div>

          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="h-4 w-4" /> Sessions Today
            </h3>
            <div className="space-y-2">
              {todaySessions.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">No sessions scheduled today.</p>
              )}
              {todaySessions.map((s) => {
                const st = sessionStatus(s.state);
                return (
                  <div key={s.id} className="flex items-center gap-3 rounded-md border p-3">
                    <div className="w-16 text-center">
                      <span className="text-xs tabular-nums text-muted-foreground">{timeStr(s.start)}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Class {s.classGrade}-{s.section} · {s.activity}</p>
                      <p className="text-xs text-muted-foreground">{s.topic}</p>
                    </div>
                    <Badge
                      variant={st.level === "success" ? "success" : st.level === "warning" ? "warning" : "danger"}
                    >
                      {st.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <BookOpen className="h-4 w-4" /> Activities Conducted
            </h3>
            <div className="flex flex-wrap gap-2">
              {activities.map((a) => (
                <Badge key={a} variant="secondary">{a}</Badge>
              ))}
              {activities.length === 0 && <span className="text-sm text-muted-foreground">—</span>}
            </div>
          </div>

          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="h-4 w-4 text-success" /> Learning Outcomes
            </h3>
            <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
              {outcomes.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
              {outcomes.length === 0 && <li>—</li>}
            </ul>
          </div>

          <Separator />

          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <User className="h-4 w-4" /> Trainer Remarks
            </h3>
            <p className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
              {missed.length > 0
                ? `${missed.length} session(s) missed due to scheduling conflict. Makeup sessions will be scheduled.`
                : "All sessions conducted as per timetable. Students showed good engagement."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
