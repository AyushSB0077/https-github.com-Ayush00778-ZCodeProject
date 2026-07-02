/**
 * AeroBay STEAM Web — Domain Types
 * Single source of truth shared across every module. The reactive store,
 * sync rules, seed data, and repository adapters all speak this language.
 */

export type Role = "super_admin" | "principal" | "coordinator" | "trainer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  /** When role === "trainer", links to a Trainer profile. */
  trainerId?: string;
  schoolId: string;
}

export interface School {
  id: string;
  name: string;
  city: string;
  classes: string[]; // e.g. ["3", "4", "5", "6", ...]
}

export interface Trainer {
  id: string;
  name: string;
  email: string;
  phone: string;
  schoolId: string;
  joiningDate: string; // ISO date
  /** Live counter: days since joining. */
  avatar?: string;
  sessionsAllotted: number;
  sessionsCompleted: number;
  attendanceTaken: number;
  reportsSubmitted: number;
}

/* ----------------------------- STEAM status ----------------------------- */

/**
 * GREEN/YELLOW/RED semantics flow through the entire platform.
 * - success  (GREEN)  = complete / on-track / available / issued
 * - warning  (YELLOW) = in-progress / behind / low-stock
 * - danger   (RED)    = exceeded / pending / out-of-stock
 */
export type StatusLevel = "success" | "warning" | "danger";

export interface Status {
  level: StatusLevel;
  label: string;
}

/* ----------------------------- Curriculum ------------------------------ */

export interface CurriculumItem {
  id: string;
  schoolId: string;
  classGrade: string; // "6"
  section: string; // "A"
  activity: string; // "Introduction to STEAM"
  topic: string; // "What is STEAM?"
  learningOutcome: string;
  pptRef?: string; // resource id in PPT repository
  worksheetRef?: string;
  /** Allocated vs conducted drive the status rule. */
  sessionsAllocated: number;
  sessionsConducted: number;
}

export interface CurriculumRow extends CurriculumItem {
  status: Status;
  progress: number; // 0–100
}

/* ------------------------------ Sessions ------------------------------- */

export type SessionState = "pending" | "in_progress" | "completed" | "missed";

export interface Session {
  id: string;
  schoolId: string;
  trainerId: string;
  classGrade: string;
  section: string;
  curriculumId?: string;
  activity: string;
  topic: string;
  /** ISO datetime for the slot. */
  start: string;
  /** Duration in minutes. */
  durationMin: number;
  state: SessionState;
  /** Set when a session is marked complete. */
  completedAt?: string;
  room?: string;
}

/* ----------------------------- Timetable ------------------------------- */

export interface TimetableSlot {
  id: string;
  schoolId: string;
  /** 0 = Sunday … 6 = Saturday */
  dayOfWeek: number;
  /** "HH:mm" 24h */
  startTime: string;
  endTime: string;
  classGrade: string;
  section: string;
  trainerId: string;
  activity: string;
  room?: string;
}

export interface Holiday {
  id: string;
  schoolId: string;
  date: string; // ISO date
  name: string;
}

export interface ExamSchedule {
  id: string;
  schoolId: string;
  date: string;
  title: string;
  classGrade: string;
}

/* ----------------------------- Attendance ------------------------------ */

export type AttendanceMark = "P" | "A";

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  sessionId: string;
  classGrade: string;
  section: string;
  date: string; // ISO date derived from the timetable/session
  marks: Record<string, AttendanceMark>; // studentId -> P|A
}

export interface Student {
  id: string;
  schoolId: string;
  name: string;
  classGrade: string;
  section: string;
  rollNo: number;
}

/* ------------------------------ Resources ------------------------------ */

export type ResourceType = "ppt" | "pdf" | "video" | "image" | "worksheet";

export interface ResourceVersion {
  version: number;
  uploadedAt: string;
  uploadedBy: string;
  sizeKb: number;
  note?: string;
}

export interface Resource {
  id: string;
  schoolId: string;
  classGrade: string;
  activity: string;
  session?: string;
  type: ResourceType;
  name: string;
  uploadedAt: string;
  versions: ResourceVersion[];
}

/* ------------------------------- Kits ---------------------------------- */

export type KitStatus = "issued" | "pending" | "returned";

export interface KitTransaction {
  id: string;
  schoolId: string;
  studentName: string;
  classGrade: string;
  section: string;
  kitName: string;
  dateIssued?: string;
  dateReturned?: string;
  status: KitStatus;
}

/* ----------------------------- Inventory ------------------------------- */

export type InventoryCategory =
  | "lab_material"
  | "tool"
  | "machine"
  | "consumable";

export interface InventoryItem {
  id: string;
  schoolId: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit?: string;
  /** Below this number → low stock (YELLOW). 0 → out (RED). */
  reorderLevel: number;
  location?: string;
}

/* --------------------------- Material requests ------------------------- */

export type MaterialApproval = "pending" | "approved" | "rejected";

export interface MaterialRequest {
  id: string;
  schoolId: string;
  trainerId: string;
  date: string;
  materialName: string;
  quantity: number;
  reason: string;
  approval: MaterialApproval;
}

/* -------------------------------- Labs --------------------------------- */

export interface LabAsset {
  id: string;
  schoolId: string;
  name: string;
  type: string; // 3D Printer, Wind Tunnel…
  status: "operational" | "maintenance" | "down";
  lastServiceDate?: string;
  notes?: string;
}

export interface ServiceLog {
  id: string;
  assetId: string;
  date: string;
  description: string;
  technician?: string;
}

/* ----------------------------- Worksheets ----------------------------- */

export type QuestionType = "mcq" | "fill" | "short" | "design";

export interface WorksheetQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  answer?: string;
  marks: number;
}

export interface Worksheet {
  id: string;
  topic: string;
  classGrade: string;
  generatedAt: string;
  questions: WorksheetQuestion[];
}

/* ---------------------------- Notifications ---------------------------- */

export type NotificationChannel = "app" | "push" | "whatsapp" | "email";

export interface AppNotification {
  id: string;
  schoolId: string;
  trainerId?: string;
  title: string;
  body: string;
  channels: NotificationChannel[];
  /** 15 min before | start | missed */
  trigger: "pre_15" | "start" | "missed" | "info";
  createdAt: string;
  read: boolean;
}

/* ------------------------------ Activity ------------------------------- */

export interface ActivityLogRow {
  id: string;
  serialNumber: number;
  date: string;
  trainerId: string;
  classGrade: string;
  section: string;
  topic: string;
  sessionStatus: SessionState;
  kitTakeaway?: string;
  materialsRequired?: string;
  mediaLink?: string;
}

/* ------------------------------ Reports -------------------------------- */

export interface DailyReport {
  id: string;
  date: string;
  trainerId: string;
  greeting: string;
  classesAllotted: number;
  classesConducted: number;
  activitiesConducted: string[];
  learningOutcomes: string[];
  remarks: string;
}
