"use client";
import * as React from "react";
import {
  CalendarDays,
  CalendarRange,
  Plus,
  Bell,
  PartyPopper,
  GraduationCap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store/engine";
import { cn } from "@/lib/utils";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function trainerName(trainers: { id: string; name: string }[], id: string) {
  return trainers.find((t) => t.id === id)?.name ?? "—";
}

export default function TimetablePage() {
  const store = useStore();
  const slots = store.timetable;
  const holidays = store.holidays;
  const exams = store.exams;
  const notifications = store.notifications;

  const hours = Array.from(new Set(slots.map((s) => s.startTime))).sort();

  const addSlot = store.addTimetableSlot;
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    dayOfWeek: "1",
    startTime: "09:00",
    endTime: "09:45",
    classGrade: "6",
    section: "A",
    trainerId: store.trainers[0]?.id ?? "",
    activity: "Introduction to STEAM",
    room: "STEAM Lab 1",
  });

  const submit = () => {
    addSlot({
      dayOfWeek: Number(form.dayOfWeek),
      startTime: form.startTime,
      endTime: form.endTime,
      classGrade: form.classGrade,
      section: form.section,
      trainerId: form.trainerId,
      activity: form.activity,
      room: form.room,
    });
    setOpen(false);
  };

  const todaysNotifs = notifications.filter(
    (n) => n.trigger === "pre_15" || n.trigger === "start" || n.trigger === "missed"
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable Management"
        description="Weekly & monthly views, holidays, exams and trainer notifications."
        icon={<CalendarDays className="h-5 w-5" />}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Add Slot
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add timetable slot</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Day</Label>
                  <Select value={form.dayOfWeek} onValueChange={(v) => setForm({ ...form, dayOfWeek: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DAYS.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Activity</Label>
                  <Input value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Start</Label>
                  <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>End</Label>
                  <Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Class</Label>
                  <Input value={form.classGrade} onChange={(e) => setForm({ ...form, classGrade: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Section</Label>
                  <Input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Trainer</Label>
                  <Select value={form.trainerId} onValueChange={(v) => setForm({ ...form, trainerId: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {store.trainers.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={submit}>Add slot</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Tabs defaultValue="weekly">
        <TabsList>
          <TabsTrigger value="weekly" className="gap-2"><CalendarDays className="h-4 w-4" /> Weekly</TabsTrigger>
          <TabsTrigger value="monthly" className="gap-2"><CalendarRange className="h-4 w-4" /> Monthly</TabsTrigger>
          <TabsTrigger value="events" className="gap-2"><PartyPopper className="h-4 w-4" /> Holidays & Exams</TabsTrigger>
        </TabsList>

        {/* Weekly grid */}
        <TabsContent value="weekly">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Timetable</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto scrollbar-thin">
              <div className="grid min-w-[760px] grid-cols-[80px_repeat(6,1fr)] gap-2">
                <div />
                {DAY_SHORT.slice(1).map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-muted-foreground">{d}</div>
                ))}
                {hours.map((h) => (
                  <React.Fragment key={h}>
                    <div className="flex items-center text-xs font-medium tabular-nums text-muted-foreground">{h}</div>
                    {DAY_SHORT.slice(1).map((_, dowIdx) => {
                      const cell = slots.find(
                        (s) => s.startTime === h && s.dayOfWeek === dowIdx + 1
                      );
                      return (
                        <div key={dowIdx} className="min-h-[56px]">
                          {cell && (
                            <div className={cn("h-full rounded-md border-l-4 border-l-primary bg-primary/5 p-2")}>
                              <p className="text-xs font-semibold">Class {cell.classGrade}-{cell.section}</p>
                              <p className="truncate text-[11px] text-muted-foreground">{cell.activity}</p>
                              <p className="truncate text-[10px] text-muted-foreground">{trainerName(store.trainers, cell.trainerId)}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly list grouped by day */}
        <TabsContent value="monthly">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DAYS.map((day, dow) => {
                  const daySlots = slots.filter((s) => s.dayOfWeek === dow).sort((a, b) => a.startTime.localeCompare(b.startTime));
                  if (daySlots.length === 0) return null;
                  return (
                    <div key={day} className="rounded-lg border p-3">
                      <p className="mb-2 text-sm font-semibold">{day}</p>
                      <div className="space-y-1.5">
                        {daySlots.map((s) => (
                          <div key={s.id} className="flex items-center justify-between text-xs">
                            <span className="tabular-nums text-muted-foreground">{s.startTime}–{s.endTime}</span>
                            <span className="font-medium">Class {s.classGrade}-{s.section}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Holidays & exams */}
        <TabsContent value="events" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><PartyPopper className="h-4 w-4 text-warning" /> Holidays</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {holidays.map((h: typeof holidays[number]) => (
                <div key={h.id} className="flex items-center justify-between rounded-md border p-2.5">
                  <span className="text-sm font-medium">{h.name}</span>
                  <Badge variant="warning">{new Date(h.date).toLocaleDateString()}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /> Exam Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {exams.map((e: typeof exams[number]) => (
                <div key={e.id} className="flex items-center justify-between rounded-md border p-2.5">
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-muted-foreground">Class {e.classGrade}</p>
                  </div>
                  <Badge variant="secondary">{new Date(e.date).toLocaleDateString()}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" /> Trainer Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">15 min before</Badge>
            <Badge variant="outline">At class start</Badge>
            <Badge variant="outline">When class missed</Badge>
            <span className="self-center">via App · Push · WhatsApp · Email</span>
          </div>
          <div className="space-y-2">
            {todaysNotifs.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">No scheduled notifications.</p>
            )}
            {todaysNotifs.map((n) => (
              <div key={n.id} className="flex items-center gap-3 rounded-md border p-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bell className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{n.body}</p>
                </div>
                <div className="flex gap-1">
                  {n.channels.map((c) => (
                    <Badge key={c} variant="secondary" className="capitalize text-[10px]">{c}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
