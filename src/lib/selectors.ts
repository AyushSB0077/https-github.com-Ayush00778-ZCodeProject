/**
 * Derived data selectors. Pure functions over the store snapshot, used by
 * multiple modules so KPIs stay consistent everywhere.
 */
import type { Session, Trainer } from "./types";
import type { Store } from "./store/engine";

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const now = () => new Date();

export function todaysSessions(s: Store): Session[] {
  const today = now();
  return s.sessions
    .filter((sess) => isSameDay(new Date(sess.start), today))
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
}

export function ongoingSession(s: Store): Session | undefined {
  const t = now();
  return s.sessions.find((sess) => {
    const start = new Date(sess.start);
    const end = new Date(+start + sess.durationMin * 60000);
    return sess.state === "in_progress" || (t >= start && t <= end && isSameDay(start, t));
  });
}

export function nextSession(s: Store): Session | undefined {
  const t = now();
  return todaysSessions(s).find(
    (sess) => sess.state === "pending" && new Date(sess.start) > t
  );
}

export function previousSession(s: Store): Session | undefined {
  const list = todaysSessions(s);
  return [...list].reverse().find((sess) => sess.state === "completed");
}

export interface SessionStats {
  allotted: number;
  conducted: number;
  completion: number; // 0-100
}

export function sessionStats(s: Store, trainerId?: string): SessionStats {
  const sessions = trainerId
    ? s.sessions.filter((x) => x.trainerId === trainerId)
    : s.sessions;
  const allotted = sessions.length;
  const conducted = sessions.filter((x) => x.state === "completed").length;
  const completion = allotted === 0 ? 0 : Math.round((conducted / allotted) * 100);
  return { allotted, conducted, completion };
}

export function trainerStats(s: Store, trainer: Trainer) {
  const stats = sessionStats(s, trainer.id);
  return {
    ...stats,
    attendanceRate: trainer.attendanceTaken,
    reports: trainer.reportsSubmitted,
  };
}

/** Days since a trainer joined — drives the live "Working with AeroBay" counter. */
export function daysSince(iso: string): number {
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

export function curriculumCompletion(s: Store): number {
  if (s.curriculum.length === 0) return 0;
  const done = s.curriculum.filter(
    (c) => c.sessionsConducted >= c.sessionsAllocated
  ).length;
  return Math.round((done / s.curriculum.length) * 100);
}

export function attendanceRate(s: Store): number {
  let present = 0;
  let total = 0;
  s.sessions
    .filter((x) => x.state === "completed")
    .forEach((sess) => {
      const rec = seedAttendanceFor(s, sess.id);
      if (rec) {
        Object.values(rec.marks).forEach((m) => {
          total++;
          if (m === "P") present++;
        });
      }
    });
  return total === 0 ? 0 : Math.round((present / total) * 100);
}

/** Look up the seeded attendance record for a session (in-memory demo). */
function seedAttendanceFor(s: Store, sessionId: string) {
  // attendance is derived in seed; here we recompute from students for live %.
  const sess = s.sessions.find((x) => x.id === sessionId);
  if (!sess) return undefined;
  const studs = s.students.filter(
    (st) => st.classGrade === sess.classGrade && st.section === sess.section
  );
  const marks: Record<string, "P" | "A"> = {};
  studs.forEach((st, idx) => (marks[st.id] = idx % 9 === 0 ? "A" : "P"));
  return { id: sessionId, marks };
}
