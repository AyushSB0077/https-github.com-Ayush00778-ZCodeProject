"use client";
import * as React from "react";
import {
  CalendarCheck,
  Users,
  Check,
  X,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store/engine";
import { cn } from "@/lib/utils";
import type { AttendanceMark } from "@/lib/types";

export default function AttendancePage() {
  const store = useStore();
  const students = store.students;
  const sessions = store.sessions.filter((s) => s.state === "completed");

  // class+section filter
  const uniqueClasses = Array.from(
    new Set(students.map((s) => `${s.classGrade}-${s.section}`))
  ).sort();
  const [selected, setSelected] = React.useState(uniqueClasses[0] ?? "6-A");
  const [grade, section] = selected.split("-");

  const classStudents = students
    .filter((s) => s.classGrade === grade && s.section === section)
    .sort((a, b) => a.rollNo - b.rollNo);

  const classSessions = sessions
    .filter((s) => s.classGrade === grade && s.section === section)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));

  // local attendance marks state (studentId -> { sessionId -> mark })
  const [marks, setMarks] = React.useState<Record<string, Record<string, AttendanceMark>>>({});

  // initialise from seed attendance
  React.useEffect(() => {
    const m: typeof marks = {};
    store.attendance
      .filter(
        (a) => a.classGrade === grade && a.section === section
      )
      .forEach((a) => {
        Object.entries(a.marks).forEach(([sid, mark]) => {
          if (!m[sid]) m[sid] = {};
          m[sid][a.sessionId] = mark;
        });
      });
    setMarks(m);
  }, [grade, section, store.attendance]);

  const toggle = (studentId: string, sessionId: string) => {
    setMarks((prev) => {
      const cur = prev[studentId]?.[sessionId] ?? "P";
      const next = cur === "P" ? "A" : "P";
      return {
        ...prev,
        [studentId]: {
          ...prev[studentId],
          [sessionId]: next,
        },
      };
    });
  };

  const markAll = (sessionId: string, mark: AttendanceMark) => {
    setMarks((prev) => {
      const next = { ...prev };
      classStudents.forEach((st) => {
        next[st.id] = { ...next[st.id], [sessionId]: mark };
      });
      return next;
    });
  };

  const computeStats = () => {
    let total = 0;
    let present = 0;
    classStudents.forEach((st) => {
      Object.values(marks[st.id] ?? {}).forEach((m) => {
        total++;
        if (m === "P") present++;
      });
    });
    return { total, present, pct: total === 0 ? 0 : Math.round((present / total) * 100) };
  };

  const stats = computeStats();

  // daily summary (last 10 sessions)
  const dailySummary = classSessions.slice(-10).map((sess) => {
    let p = 0;
    let t = classStudents.length;
    classStudents.forEach((st) => {
      if (marks[st.id]?.[sess.id] === "P") p++;
    });
    return { date: sess.start.slice(0, 10), session: sess.activity, p, t, pct: t === 0 ? 0 : Math.round((p / t) * 100) };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        description="Class-wise, student-wise P/A marking with daily & monthly summaries."
        icon={<CalendarCheck className="h-5 w-5" />}
        actions={
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {uniqueClasses.map((c) => (
                <SelectItem key={c} value={c}>Class {c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Students" value={classStudents.length} icon={Users} />
        <StatCard label="Sessions Completed" value={classSessions.length} icon={CalendarCheck} />
        <StatCard label="Attendance Rate" value={`${stats.pct}%`} icon={BarChart3} accent={stats.pct >= 80 ? "text-success" : stats.pct >= 60 ? "text-warning" : "text-danger"} />
      </div>

      <Tabs defaultValue="register">
        <TabsList>
          <TabsTrigger value="register">Attendance Register</TabsTrigger>
          <TabsTrigger value="daily">Daily Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="register">
          <Card>
            <CardHeader>
              <CardTitle>
                Class {grade}-{section} — Attendance Register
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto scrollbar-thin">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[60px]">Roll</TableHead>
                    <TableHead>Student</TableHead>
                    {classSessions.map((sess) => (
                      <TableHead key={sess.id} className="min-w-[52px] text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] tabular-nums">{sess.start.slice(11, 16)}</span>
                          <span className="text-[9px] text-muted-foreground">{sess.activity.slice(0, 8)}</span>
                          <div className="flex gap-0.5">
                            <button
                              onClick={() => markAll(sess.id, "P")}
                              className="rounded bg-success/20 px-1 text-[8px] text-success hover:bg-success/30"
                              title="Mark all present"
                            >
                              P
                            </button>
                            <button
                              onClick={() => markAll(sess.id, "A")}
                              className="rounded bg-danger/20 px-1 text-[8px] text-danger hover:bg-danger/30"
                              title="Mark all absent"
                            >
                              A
                            </button>
                          </div>
                        </div>
                      </TableHead>
                    ))}
                    <TableHead className="text-center">%</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classStudents.map((st) => {
                    const rowMarks = marks[st.id] ?? {};
                    const p = Object.values(rowMarks).filter((m) => m === "P").length;
                    const t = classSessions.length;
                    const pct = t === 0 ? 0 : Math.round((p / t) * 100);
                    return (
                      <TableRow key={st.id}>
                        <TableCell className="font-medium tabular-nums">{st.rollNo}</TableCell>
                        <TableCell className="font-medium">{st.name}</TableCell>
                        {classSessions.map((sess) => {
                          const mark = rowMarks[sess.id] ?? "P";
                          return (
                            <TableCell key={sess.id} className="text-center">
                              <button
                                onClick={() => toggle(st.id, sess.id)}
                                className={cn(
                                  "inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold transition-colors",
                                  mark === "P"
                                    ? "bg-success/20 text-success hover:bg-success/30"
                                    : "bg-danger/20 text-danger hover:bg-danger/30"
                                )}
                                title="Click to toggle"
                              >
                                {mark}
                              </button>
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center">
                          <span className={cn("text-xs font-bold", pct >= 80 ? "text-success" : pct >= 60 ? "text-warning" : "text-danger")}>
                            {pct}%
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="daily">
          <Card>
            <CardHeader>
              <CardTitle>Daily Attendance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailySummary.map((d, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-md border p-3">
                    <div className="w-24 text-xs tabular-nums text-muted-foreground">{d.date}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{d.session}</p>
                      <Progress value={d.pct} className="mt-1 h-1.5" />
                    </div>
                    <div className="text-sm tabular-nums">
                      <span className="font-medium">{d.p}</span>
                      <span className="text-muted-foreground">/{d.t}</span>
                    </div>
                    <Badge variant={d.pct >= 80 ? "success" : d.pct >= 60 ? "warning" : "danger"}>
                      {d.pct}%
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
