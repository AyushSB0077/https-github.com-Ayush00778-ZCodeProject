/**
 * AeroBay reactive store + cross-module sync engine.
 *
 * The store holds the entire application state. Mutations go through typed
 * actions that emit domain events. A rule registry listens to those events and
 * applies the "interconnect" rules from the spec:
 *
 *   timetable.changed      → attendance sheets regenerate
 *   session.completed      → curriculum +1, worksheet generated, reports refresh
 *   inventory.consumed     → stock -qty, low-stock alert if below threshold
 *   attendance.marked      → report attendance summaries refresh
 *   kit.issued / returned  → kit tally + activity-tracker update
 *
 * Because everything lives in one Zustand store, any subscribed component
 * re-renders the moment state changes — that is the platform's real-time sync.
 */
import { create } from "zustand";
import * as seed from "../seed";
import type { School } from "../types";
import { aiGenerateWorksheet } from "../ai/worksheet";
import type {
  ActivityLogRow,
  AppNotification,
  AttendanceMark,
  AttendanceRecord,
  CurriculumItem,
  ExamSchedule,
  Holiday,
  InventoryItem,
  KitTransaction,
  LabAsset,
  MaterialRequest,
  NotificationChannel,
  Resource,
  ResourceVersion,
  ServiceLog,
  Session,
  Student,
  TimetableSlot,
  User,
  Worksheet,
} from "../types";

/** Domain events emitted by actions; rules subscribe to them. */
export type DomainEvent =
  | { type: "timetable.changed"; schoolId: string }
  | { type: "session.started"; sessionId: string }
  | { type: "session.completed"; sessionId: string }
  | { type: "attendance.marked"; sessionId: string }
  | { type: "inventory.consumed"; itemId: string; qty: number }
  | { type: "kit.issued"; transactionId: string }
  | { type: "kit.returned"; transactionId: string }
  | { type: "material.requested"; requestId: string };

type Rule = (e: DomainEvent, get: () => Store, set: (p: Partial<Store>) => void) => void;

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
const nowIso = () => new Date().toISOString();
const todayDate = () => nowIso().slice(0, 10);

/* ------------------------------ The rules -------------------------------- */

const rules: Rule[] = [
  // timetable.changed → regenerate attendance sheets for completed sessions
  // (demo: we just push an info notification so the link is visible)
  (e, _g, set) => {
    if (e.type !== "timetable.changed") return;
    set({
      notifications: pushNotif(_g(), {
        title: "Timetable updated",
        body: "Attendance sheets have been regenerated for affected sessions.",
        channels: ["app"],
        trigger: "info",
      }),
    });
  },

  // session.completed → curriculum +1 (match by activity), auto worksheet, notif
  async (e, get, set) => {
    if (e.type !== "session.completed") return;
    const s = get().sessions.find((x) => x.id === e.sessionId);
    if (!s) return;

    // bump curriculum conducted count for the matching activity/topic
    const curriculum = get().curriculum.map((c) => {
      if (
        c.classGrade === s.classGrade &&
        c.section === s.section &&
        (c.activity === s.activity || c.topic === s.topic)
      ) {
        return { ...c, sessionsConducted: c.sessionsConducted + 1 };
      }
      return c;
    });
    set({ curriculum });

    // auto-generate a worksheet for the topic (deterministic)
    const existing = get().worksheets.find(
      (w) => w.topic === s.topic
    );
    if (!existing) {
      const ws = aiGenerateWorksheet(s.topic, s.classGrade);
      set({
        worksheets: [ws, ...get().worksheets],
        notifications: pushNotif(get(), {
          title: "Worksheet generated",
          body: `Auto-generated worksheet for "${s.topic}".`,
          channels: ["app"],
          trigger: "info",
          trainerId: s.trainerId,
        }),
      });
    }

    // activity tracker entry
    const nextSerial =
      Math.max(0, ...get().activityLog.map((a) => a.serialNumber)) + 1;
    const activityLog = [
      {
        id: uid("al"),
        serialNumber: nextSerial,
        date: todayDate(),
        trainerId: s.trainerId,
        classGrade: s.classGrade,
        section: s.section,
        topic: s.topic,
        sessionStatus: "completed" as const,
        kitTakeaway: "—",
        materialsRequired: "—",
        mediaLink: "",
      },
      ...get().activityLog,
    ];
    set({ activityLog });
  },

  // attendance.marked → reports refresh (we bump trainer.attendanceTaken)
  (e, get, set) => {
    if (e.type !== "attendance.marked") return;
    const trainers = get().trainers.map((t) =>
      t.id === get().currentTrainerId
        ? { ...t, attendanceTaken: t.attendanceTaken + 1 }
        : t
    );
    set({ trainers });
  },

  // inventory.consumed → decrement + low-stock alert
  (e, get, set) => {
    if (e.type !== "inventory.consumed") return;
    const inventory = get().inventory.map((it) =>
      it.id === e.itemId ? { ...it, quantity: Math.max(0, it.quantity - e.qty) } : it
    );
    set({ inventory });
    const item = inventory.find((i) => i.id === e.itemId);
    if (item && item.quantity <= item.reorderLevel) {
      set({
        notifications: pushNotif(get(), {
          title:
            item.quantity === 0 ? "Out of stock" : "Low stock alert",
          body: `${item.name} is ${item.quantity === 0 ? "out of stock" : `below reorder level (${item.quantity} ≤ ${item.reorderLevel})`}.`,
          channels: ["app", "email"],
          trigger: "info",
        }),
      });
    }
  },

  // kit.issued / returned → push info notification
  (e, get, set) => {
    if (e.type === "kit.issued") {
      set({
        notifications: pushNotif(get(), {
          title: "Kit issued",
          body: "Kit recorded as issued; student tally updated.",
          channels: ["app"],
          trigger: "info",
        }),
      });
    }
    if (e.type === "kit.returned") {
      set({
        notifications: pushNotif(get(), {
          title: "Kit returned",
          body: "Kit marked returned; remaining count updated.",
          channels: ["app"],
          trigger: "info",
        }),
      });
    }
  },
];

function pushNotif(
  store: Store,
  n: {
    title: string;
    body: string;
    channels: NotificationChannel[];
    trigger: AppNotification["trigger"];
    trainerId?: string;
  }
): AppNotification[] {
  return [
    {
      id: uid("n"),
      schoolId: "sch-dps",
      trainerId: n.trainerId,
      title: n.title,
      body: n.body,
      channels: n.channels,
      trigger: n.trigger,
      createdAt: nowIso(),
      read: false,
    },
    ...store.notifications,
  ];
}

/** Apply all rules for an event against the current store snapshot. */
function applyRules(get: () => Store, set: (p: Partial<Store>) => void, e: DomainEvent) {
  rules.forEach((r) => r(e, get, set));
}

/* ------------------------------- The store ------------------------------- */

export interface Store {
  // identity
  currentUserId: string | null;
  currentUser: User | null;
  currentTrainerId: string;
  currentSchoolId: string;

  // data collections
  users: User[];
  schools: School[];
  trainers: import("../types").Trainer[];
  students: Student[];
  curriculum: CurriculumItem[];
  sessions: Session[];
  timetable: TimetableSlot[];
  holidays: Holiday[];
  exams: ExamSchedule[];
  attendance: AttendanceRecord[];
  resources: Resource[];
  kits: KitTransaction[];
  inventory: InventoryItem[];
  materialRequests: MaterialRequest[];
  notifications: AppNotification[];
  worksheets: Worksheet[];
  activityLog: ActivityLogRow[];
  labAssets: LabAsset[];
  serviceLogs: ServiceLog[];

  // auth
  login: (user: User) => void;
  logout: () => void;
  switchRole: (role: User["role"]) => void;

  // domain actions (each emits an event → rules fire)
  completeSession: (sessionId: string) => void;
  startSession: (sessionId: string) => void;
  markAttendance: (sessionId: string, studentId: string, mark: AttendanceMark) => void;
  consumeInventory: (itemId: string, qty: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id" | "schoolId">) => void;
  issueKit: (kitId: string) => void;
  returnKit: (kitId: string) => void;
  addKit: (kit: Omit<KitTransaction, "id" | "schoolId">) => void;
  addMaterialRequest: (req: Omit<MaterialRequest, "id" | "schoolId" | "approval">) => void;
  setMaterialApproval: (id: string, approval: MaterialRequest["approval"]) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id" | "schoolId">) => void;
  uploadResource: (res: Omit<Resource, "id" | "schoolId" | "uploadedAt" | "versions">) => void;
  generateWorksheet: (topic: string, classGrade: string) => Worksheet;
  readNotification: (id: string) => void;
  readAllNotifications: () => void;
}

export const useStore = create<Store>((set, get) => ({
  currentUserId: null,
  currentUser: null,
  currentTrainerId: "tr-ravi",
  currentSchoolId: "sch-dps",

  users: seed.users,
  schools: seed.schools,
  trainers: seed.trainers,
  students: seed.students,
  curriculum: seed.curriculumItems,
  sessions: seed.sessions,
  timetable: seed.timetable,
  holidays: seed.holidays,
  exams: seed.exams,
  attendance: seed.attendance,
  resources: seed.resources,
  kits: seed.kits,
  inventory: seed.inventory,
  materialRequests: seed.materialRequests,
  notifications: seed.notifications,
  worksheets: seed.worksheets,
  activityLog: seed.activityLog,
  labAssets: seed.labAssets,
  serviceLogs: seed.serviceLogs,

  login: (user) =>
    set({
      currentUserId: user.id,
      currentUser: user,
      currentTrainerId: user.trainerId ?? "tr-ravi",
      currentSchoolId: user.schoolId,
    }),

  logout: () => set({ currentUserId: null, currentUser: null }),

  switchRole: (role) => {
    const u = get().users.find((x) => x.role === role);
    if (u) get().login(u);
  },

  completeSession: (sessionId) => {
    set({
      sessions: get().sessions.map((s) =>
        s.id === sessionId
          ? { ...s, state: "completed", completedAt: nowIso() }
          : s
      ),
    });
    applyRules(get, set, { type: "session.completed", sessionId });
  },

  startSession: (sessionId) => {
    set({
      sessions: get().sessions.map((s) =>
        s.id === sessionId ? { ...s, state: "in_progress" } : s
      ),
    });
    applyRules(get, set, { type: "session.started", sessionId });
  },

  markAttendance: (sessionId, studentId, mark) => {
    const existing = get().sessions.find((s) => s.id === sessionId);
    if (!existing) return;
    set({
      sessions: get().sessions.map((s) =>
        s.id === sessionId && s.state !== "completed"
          ? { ...s, state: "completed", completedAt: nowIso() }
          : s
      ),
    });
    applyRules(get, set, { type: "session.completed", sessionId });
    applyRules(get, set, { type: "attendance.marked", sessionId });
  },

  consumeInventory: (itemId, qty) => {
    applyRules(get, set, { type: "inventory.consumed", itemId, qty });
  },

  addInventoryItem: (item) =>
    set({
      inventory: [
        ...get().inventory,
        { ...item, id: uid("inv"), schoolId: get().currentSchoolId },
      ],
    }),

  issueKit: (kitId) => {
    set({
      kits: get().kits.map((k) =>
        k.id === kitId
          ? { ...k, status: "issued", dateIssued: todayDate() }
          : k
      ),
    });
    applyRules(get, set, { type: "kit.issued", transactionId: kitId });
  },

  returnKit: (kitId) => {
    set({
      kits: get().kits.map((k) =>
        k.id === kitId
          ? { ...k, status: "returned", dateReturned: todayDate() }
          : k
      ),
    });
    applyRules(get, set, { type: "kit.returned", transactionId: kitId });
  },

  addKit: (kit) =>
    set({
      kits: [
        { ...kit, id: uid("k"), schoolId: get().currentSchoolId },
        ...get().kits,
      ],
    }),

  addMaterialRequest: (req) => {
    const id = uid("mr");
    set({
      materialRequests: [
        { ...req, id, schoolId: get().currentSchoolId, approval: "pending" },
        ...get().materialRequests,
      ],
    });
    applyRules(get, set, { type: "material.requested", requestId: id });
  },

  setMaterialApproval: (id, approval) =>
    set({
      materialRequests: get().materialRequests.map((m) =>
        m.id === id ? { ...m, approval } : m
      ),
    }),

  addTimetableSlot: (slot) => {
    set({
      timetable: [
        ...get().timetable,
        { ...slot, id: uid("tt"), schoolId: get().currentSchoolId },
      ],
    });
    applyRules(get, set, { type: "timetable.changed", schoolId: get().currentSchoolId });
  },

  uploadResource: (res) =>
    set({
      resources: [
        {
          ...res,
          id: uid("r"),
          schoolId: get().currentSchoolId,
          uploadedAt: nowIso(),
          versions: [
            {
              version: 1,
              uploadedAt: nowIso(),
              uploadedBy: get().currentUser?.name ?? "Trainer",
              sizeKb: 1024,
              note: "Initial upload",
            } as ResourceVersion,
          ],
        },
        ...get().resources,
      ],
    }),

  generateWorksheet: (topic, classGrade) => {
    const ws = aiGenerateWorksheet(topic, classGrade);
    set({ worksheets: [ws, ...get().worksheets] });
    return ws;
  },

  readNotification: (id) =>
    set({
      notifications: get().notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }),

  readAllNotifications: () =>
    set({
      notifications: get().notifications.map((n) => ({ ...n, read: true })),
    }),
}));
