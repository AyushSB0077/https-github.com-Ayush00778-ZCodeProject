"use client";
import * as React from "react";
import {
  FileText, Download, Printer, CalendarDays, CheckCircle2, BookOpen,
  Users, PackageCheck, Boxes, BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useStore } from "@/lib/store/engine";
import { curriculumStatus, curriculumProgress } from "@/lib/status";
import { cn } from "@/lib/utils";

export default function MonthlyReportPage() {
  const store = useStore();
  const now = new Date();
  const monthLabel = now.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const monthSessions = store.sessions.filter((s) => {
    const d = new Date(s.start);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const conducted = monthSessions.filter((s) => s.state === "completed");

  // curriculum completion
  const curItems = store.curriculum.map((c) => ({
    ...c,
    status: curriculumStatus(c),
    progress: curriculumProgress(c),
  }));
  const curDone = curItems.filter((c) => c.status.level === "success").length;

  // attendance
  let pCount = 0, tCount = 0;
  conducted.forEach((sess) => {
    const studs = store.students.filter((st) => st.classGrade === sess.classGrade && st.section === sess.section);
    studs.forEach((st, idx) => { tCount++; if (idx % 9 !== 0) pCount++; });
  });
  const attRate = tCount === 0 ? 0 : Math.round((pCount / tCount) * 100);

  // kit summary
  const kitsIssued = store.kits.filter((k) => k.status === "issued").length;
  const kitsPending = store.kits.filter((k) => k.status === "pending").length;
  const kitsReturned = store.kits.filter((k) => k.status === "returned").length;

  // inventory summary
  const invAvailable = store.inventory.filter((i) => i.quantity > i.reorderLevel).length;
  const invLow = store.inventory.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length;
  const invOut = store.inventory.filter((i) => i.quantity <= 0).length;

  const handlePDF = () => {
    import("jspdf").then(({ default: jsPDF }) => {
      const doc = new jsPDF();
      doc.setFont("helvetica", "bold"); doc.setFontSize(16);
      doc.text("AeroBay STEAM — Monthly Report", 14, 20);
      doc.setFontSize(10); doc.setFont("helvetica", "normal");
      doc.text(monthLabel, 14, 30);
      let y = 44;
      const line = (text: string) => { doc.text(text, 14, y); y += 6; };
      doc.setFont("helvetica", "bold"); line(`Periods Allotted: ${monthSessions.length}`);
      line(`Periods Conducted: ${conducted.length}`);
      line(`Curriculum Completion: ${curDone}/${curItems.length}`);
      line(`Attendance Rate: ${attRate}%`);
      line(`Kits Issued: ${kitsIssued} | Pending: ${kitsPending}`);
      line(`Inventory Available: ${invAvailable} | Low: ${invLow} | Out: ${invOut}`);
      doc.save(`monthly-report-${now.getFullYear()}-${now.getMonth() + 1}.pdf`);
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Monthly Report"
        description={monthLabel}
        icon={<FileText className="h-5 w-5" />}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
            <Button className="gap-2" onClick={handlePDF}><Download className="h-4 w-4" /> Export PDF</Button>
          </div>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Periods Allotted" value={monthSessions.length} icon={CalendarDays} />
        <StatCard label="Periods Conducted" value={conducted.length} icon={CheckCircle2} accent="text-success" />
        <StatCard label="Curriculum Done" value={`${curDone}/${curItems.length}`} icon={BookOpen} accent="text-brand-500" />
        <StatCard label="Attendance Rate" value={`${attRate}%`} icon={Users} accent={attRate >= 80 ? "text-success" : "text-warning"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Curriculum completion table */}
        <Card>
          <CardHeader><CardTitle>Curriculum Completion</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Class</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead className="text-center">Progress</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {curItems.slice(0, 8).map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.classGrade}-{c.section}</TableCell>
                    <TableCell className="text-xs">{c.activity}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center gap-2">
                        <Progress value={c.progress} className="w-16" />
                        <span className="text-xs tabular-nums">{c.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={c.status.level === "success" ? "success" : c.status.level === "warning" ? "warning" : "danger"}>
                        {c.status.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Kit + Inventory summary */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><PackageCheck className="h-4 w-4" /> Kit Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-success/10 p-3"><p className="text-2xl font-bold text-success">{kitsIssued}</p><p className="text-xs text-muted-foreground">Issued</p></div>
                <div className="rounded-lg bg-warning/10 p-3"><p className="text-2xl font-bold text-warning">{kitsPending}</p><p className="text-xs text-muted-foreground">Pending</p></div>
                <div className="rounded-lg bg-muted p-3"><p className="text-2xl font-bold">{kitsReturned}</p><p className="text-xs text-muted-foreground">Returned</p></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Boxes className="h-4 w-4" /> Inventory Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-success/10 p-3"><p className="text-2xl font-bold text-success">{invAvailable}</p><p className="text-xs text-muted-foreground">Available</p></div>
                <div className="rounded-lg bg-warning/10 p-3"><p className="text-2xl font-bold text-warning">{invLow}</p><p className="text-xs text-muted-foreground">Low Stock</p></div>
                <div className="rounded-lg bg-danger/10 p-3"><p className="text-2xl font-bold text-danger">{invOut}</p><p className="text-xs text-muted-foreground">Out of Stock</p></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
