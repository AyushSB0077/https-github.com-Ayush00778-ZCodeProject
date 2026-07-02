/**
 * Seed data for AeroBay STEAM Web.
 * Realistic and internally consistent so every module shows meaningful state
 * and the cross-module sync engine has events to demonstrate.
 */
import { addDays, subDays, formatISO } from "date-fns";
import type {
  ActivityLogRow,
  AppNotification,
  AttendanceRecord,
  CurriculumItem,
  DailyReport,
  ExamSchedule,
  Holiday,
  InventoryItem,
  KitTransaction,
  LabAsset,
  MaterialRequest,
  Resource,
  School,
  ServiceLog,
  Session,
  Student,
  TimetableSlot,
  Trainer,
  User,
  Worksheet,
} from "../types";

export const TODAY = new Date();

const iso = (d: Date) => formatISO(d, { representation: "complete" });
const date = (d: Date) => formatISO(d, { representation: "date" });
const atTime = (d: Date, h: number, m = 0) => {
  const x = new Date(d);
  x.setHours(h, m, 0, 0);
  return iso(x);
};

/* -------------------------------- Schools ------------------------------- */

export const schools: School[] = [
  {
    id: "sch-dps",
    name: "Delhi Public School — Bangalore",
    city: "Bengaluru",
    classes: ["3", "4", "5", "6", "7", "8", "9", "10"],
  },
  {
    id: "sch-heritage",
    name: "Heritage International School",
    city: "Gurugram",
    classes: ["4", "5", "6", "7", "8"],
  },
  {
    id: "sch-oakridge",
    name: "Oakridge Global School",
    city: "Hyderabad",
    classes: ["5", "6", "7", "8", "9"],
  },
];

/* ------------------------------- Trainers -------------------------------- */

export const trainers: Trainer[] = [
  {
    id: "tr-ravi",
    name: "Ravi Sharma",
    email: "ravi.sharma@aerobay.in",
    phone: "+91 98100 11111",
    schoolId: "sch-dps",
    joiningDate: date(subDays(TODAY, 328)),
    sessionsAllotted: 412,
    sessionsCompleted: 286,
    attendanceTaken: 271,
    reportsSubmitted: 64,
  },
  {
    id: "tr-priya",
    name: "Priya Nair",
    email: "priya.nair@aerobay.in",
    phone: "+91 98200 22222",
    schoolId: "sch-dps",
    joiningDate: date(subDays(TODAY, 196)),
    sessionsAllotted: 318,
    sessionsCompleted: 240,
    attendanceTaken: 232,
    reportsSubmitted: 48,
  },
  {
    id: "tr-arjun",
    name: "Arjun Mehta",
    email: "arjun.mehta@aerobay.in",
    phone: "+91 98300 33333",
    schoolId: "sch-heritage",
    joiningDate: date(subDays(TODAY, 142)),
    sessionsAllotted: 204,
    sessionsCompleted: 158,
    attendanceTaken: 150,
    reportsSubmitted: 31,
  },
];

/* --------------------------------- Users --------------------------------- */

export const users: User[] = [
  {
    id: "u-admin",
    name: "Anita Verma",
    email: "anita.verma@aerobay.in",
    role: "super_admin",
    schoolId: "sch-dps",
  },
  {
    id: "u-principal",
    name: "Dr. Meera Iyer",
    email: "principal@dps.edu",
    role: "principal",
    schoolId: "sch-dps",
  },
  {
    id: "u-coord",
    name: "Sanjay Gupta",
    email: "coord@dps.edu",
    role: "coordinator",
    schoolId: "sch-dps",
  },
  {
    id: "u-trainer",
    name: "Ravi Sharma",
    email: "ravi.sharma@aerobay.in",
    role: "trainer",
    trainerId: "tr-ravi",
    schoolId: "sch-dps",
  },
];

/* ------------------------------ Curriculum ------------------------------ */

/** Factory keeps curriculum id stable so sessions/reports can reference it. */
function curriculum(
  id: string,
  grade: string,
  section: string,
  activity: string,
  topic: string,
  outcome: string,
  allocated: number,
  conducted: number
): CurriculumItem {
  return {
    id,
    schoolId: "sch-dps",
    classGrade: grade,
    section,
    activity,
    topic,
    learningOutcome: outcome,
    sessionsAllocated: allocated,
    sessionsConducted: conducted,
  };
}

export const curriculumItems: CurriculumItem[] = [
  curriculum(
    "c-1",
    "6",
    "A",
    "Introduction to STEAM",
    "What is STEAM?",
    "Define STEAM and identify its five disciplines in real-world objects.",
    4,
    3
  ),
  curriculum(
    "c-2",
    "6",
    "A",
    "Introduction to STEAM",
    "Engineering Design Process",
    "Apply the 5-step design process to a simple problem.",
    4,
    4
  ),
  curriculum(
    "c-3",
    "6",
    "A",
    "Robotics",
    "Sensors & Actuators",
    "Differentiate sensors from actuators and list 3 of each.",
    6,
    2
  ),
  curriculum(
    "c-4",
    "7",
    "B",
    "Aerodynamics",
    "Wind Tunnel Basics",
    "Explain lift, drag and how a wind tunnel measures airflow.",
    5,
    5
  ),
  curriculum(
    "c-5",
    "7",
    "B",
    "Aerodynamics",
    "Airfoil Design",
    "Relate airfoil shape to lift and design a basic wing profile.",
    5,
    6
  ),
  curriculum(
    "c-6",
    "8",
    "A",
    "3D Printing",
    "CAD Modelling",
    "Model a simple bracket in Tinkercad and export an STL.",
    6,
    4
  ),
  curriculum(
    "c-7",
    "8",
    "A",
    "3D Printing",
    "Slicing & G-code",
    "Slice a model and explain infill, layer height and supports.",
    4,
    1
  ),
  curriculum(
    "c-8",
    "9",
    "C",
    "Arduino & IoT",
    "Blink & Digital I/O",
    "Wire an LED and write the Blink sketch; explain digitalWrite.",
    5,
    3
  ),
];

/* ------------------------------- Students -------------------------------- */

const firstNames = [
  "Aarav",
  "Diya",
  "Vivaan",
  "Ananya",
  "Reyansh",
  "Ishaan",
  "Saanvi",
  "Aditya",
  "Myra",
  "Kabir",
  "Aanya",
  "Vihaan",
];
const lastNames = [
  "Reddy",
  "Khanna",
  "Patel",
  "Singh",
  "Rao",
  "Gupta",
  "Nair",
  "Khan",
  "Joshi",
  "Das",
];

const students: Student[] = [];
let rollCounter = 1;
(["6-A", "7-B", "8-A", "9-C"] as const).forEach((cs) => {
  const [grade, section] = cs.split("-");
  for (let i = 0; i < 12; i++) {
    students.push({
      id: `stu-${cs}-${i}`,
      schoolId: "sch-dps",
      name: `${firstNames[i % firstNames.length]} ${
        lastNames[(i + 3) % lastNames.length]
      }`,
      classGrade: grade,
      section,
      rollNo: i + 1,
    });
  }
});
export { students };

/* ------------------------------ Timetable -------------------------------- */

function slot(
  id: string,
  dow: number,
  start: string,
  end: string,
  grade: string,
  section: string,
  trainerId: string,
  activity: string,
  room = "STEAM Lab 1"
): TimetableSlot {
  return { id, schoolId: "sch-dps", dayOfWeek: dow, startTime: start, endTime: end, classGrade: grade, section, trainerId, activity, room };
}

export const timetable: TimetableSlot[] = [
  // Monday
  slot("tt-1", 1, "09:00", "09:45", "6", "A", "tr-ravi", "Introduction to STEAM"),
  slot("tt-2", 1, "10:00", "10:45", "7", "B", "tr-priya", "Aerodynamics"),
  slot("tt-3", 1, "11:30", "12:15", "8", "A", "tr-ravi", "3D Printing"),
  // Tuesday
  slot("tt-4", 2, "09:00", "09:45", "9", "C", "tr-arjun", "Arduino & IoT"),
  slot("tt-5", 2, "11:00", "11:45", "6", "A", "tr-ravi", "Introduction to STEAM"),
  // Wednesday
  slot("tt-6", 3, "09:00", "09:45", "7", "B", "tr-priya", "Aerodynamics"),
  slot("tt-7", 3, "12:00", "12:45", "8", "A", "tr-ravi", "3D Printing"),
  // Thursday
  slot("tt-8", 4, "10:00", "10:45", "6", "A", "tr-ravi", "Introduction to STEAM"),
  slot("tt-9", 4, "11:30", "12:15", "9", "C", "tr-arjun", "Arduino & IoT"),
  // Friday
  slot("tt-10", 5, "09:00", "09:45", "8", "A", "tr-ravi", "3D Printing"),
  slot("tt-11", 5, "10:30", "11:15", "7", "B", "tr-priya", "Aerodynamics"),
];

export const holidays: Holiday[] = [
  { id: "h-1", schoolId: "sch-dps", date: date(addDays(TODAY, 2)), name: "School Foundation Day" },
  { id: "h-2", schoolId: "sch-dps", date: date(addDays(TODAY, 9)), name: "Regional Holiday" },
];

export const exams: ExamSchedule[] = [
  { id: "e-1", schoolId: "sch-dps", date: date(addDays(TODAY, 14)), title: "Mid-Term STEAM Assessment", classGrade: "8" },
  { id: "e-2", schoolId: "sch-dps", date: date(addDays(TODAY, 21)), title: "Robotics Practical", classGrade: "9" },
];

/* -------------------------------- Sessions ------------------------------- */

/**
 * Build sessions for the last ~14 days and today from the weekly timetable.
 * A few are completed, one is in_progress (today), the rest pending/missed —
 * giving the dashboard and reports rich, realistic data.
 */
function buildSessions(): Session[] {
  const out: Session[] = [];
  let i = 0;
  const stateForOffset = (off: number): Session["state"] => {
    if (off < 0) return Math.random() > 0.18 ? "completed" : "missed";
    if (off === 0) return "completed"; // earlier today, already done
    return "pending";
  };
  for (let off = -13; off <= 7; off++) {
    const day = addDays(TODAY, off);
    const dow = day.getDay();
    timetable
      .filter((s) => s.dayOfWeek === dow)
      .forEach((s, idx) => {
        const [h, m] = s.startTime.split(":").map(Number);
        const start = atTime(day, h, m);
        const state = stateForOffset(off);
        out.push({
          id: `sess-${off}-${s.id}-${idx}`,
          schoolId: s.schoolId,
          trainerId: s.trainerId,
          classGrade: s.classGrade,
          section: s.section,
          activity: s.activity,
          topic: `${s.activity} — Session ${idx + 1}`,
          start,
          durationMin: 45,
          state,
          completedAt: state === "completed" ? start : undefined,
          room: s.room,
        });
        i++;
      });
  }
  return out;
}

export const sessions: Session[] = buildSessions();

/** Two live "today" anchors for the dashboard: one just-completed, one upcoming. */
export const todayAnchors = {
  ongoingId: sessions.find(
    (s) => s.state === "completed" && new Date(s.start).toDateString() === TODAY.toDateString()
  )?.id,
  nextId: sessions.find(
    (s) => s.state === "pending" && new Date(s.start).toDateString() === TODAY.toDateString()
  )?.id,
};

/* ------------------------------ Attendance ------------------------------- */

export const attendance: AttendanceRecord[] = sessions
  .filter((s) => s.state === "completed")
  .map((s) => {
    const classStudents = students.filter(
      (st) => st.classGrade === s.classGrade && st.section === s.section
    );
    const marks: Record<string, "P" | "A"> = {};
    classStudents.forEach((st, idx) => {
      marks[st.id] = idx % 9 === 0 ? "A" : "P"; // ~11% absent
    });
    return {
      id: `att-${s.id}`,
      schoolId: s.schoolId,
      sessionId: s.id,
      classGrade: s.classGrade,
      section: s.section,
      date: date(new Date(s.start)),
      marks,
    };
  });

/* ------------------------------- Resources ------------------------------- */

function res(
  id: string,
  grade: string,
  activity: string,
  type: Resource["type"],
  name: string,
  session?: string
): Resource {
  return {
    id,
    schoolId: "sch-dps",
    classGrade: grade,
    activity,
    session,
    type,
    name,
    uploadedAt: iso(subDays(TODAY, 20)),
    versions: [
      { version: 1, uploadedAt: iso(subDays(TODAY, 20)), uploadedBy: "Ravi Sharma", sizeKb: 1840, note: "Initial draft" },
      { version: 2, uploadedAt: iso(subDays(TODAY, 6)), uploadedBy: "Priya Nair", sizeKb: 2210, note: "Added assessment slide" },
    ],
  };
}

export const resources: Resource[] = [
  res("r-1", "6", "Introduction to STEAM", "ppt", "Intro-to-STEAM.pptx", "What is STEAM?"),
  res("r-2", "6", "Introduction to STEAM", "worksheet", "STEAM-basics-worksheet.pdf"),
  res("r-3", "6", "Introduction to STEAM", "video", "STEAM-real-world.mp4"),
  res("r-4", "6", "Robotics", "ppt", "Robotics-Sensors.pptx"),
  res("r-5", "6", "Robotics", "worksheet", "Robotics-lab-sheet.pdf"),
  res("r-6", "7", "Aerodynamics", "ppt", "Aerodynamics-Wind-Tunnel.pptx"),
  res("r-7", "7", "Aerodynamics", "video", "Wind-tunnel-demo.mp4"),
  res("r-8", "8", "3D Printing", "ppt", "3D-Printing-CAD.pptx"),
  res("r-9", "8", "3D Printing", "pdf", "Slicing-cheatsheet.pdf"),
  res("r-10", "9", "Arduino & IoT", "ppt", "Arduino-Blink.pptx"),
  res("r-11", "9", "Arduino & IoT", "image", "Blink-circuit-diagram.png"),
];

/* --------------------------------- Kits ---------------------------------- */

export const kits: KitTransaction[] = [
  { id: "k-1", schoolId: "sch-dps", studentName: "Aarav Reddy", classGrade: "6", section: "A", kitName: "Robotics Starter Kit", dateIssued: date(subDays(TODAY, 3)), status: "issued" },
  { id: "k-2", schoolId: "sch-dps", studentName: "Diya Khanna", classGrade: "6", section: "A", kitName: "Robotics Starter Kit", dateIssued: date(subDays(TODAY, 3)), dateReturned: date(subDays(TODAY, 1)), status: "returned" },
  { id: "k-3", schoolId: "sch-dps", studentName: "Vivaan Patel", classGrade: "7", section: "B", kitName: "Wind Tunnel Kit", status: "pending" },
  { id: "k-4", schoolId: "sch-dps", studentName: "Ananya Singh", classGrade: "7", section: "B", kitName: "RC Plane Kit", dateIssued: date(subDays(TODAY, 2)), status: "issued" },
  { id: "k-5", schoolId: "sch-dps", studentName: "Reyansh Rao", classGrade: "8", section: "A", kitName: "3D Printing Filament Pack", status: "pending" },
  { id: "k-6", schoolId: "sch-dps", studentName: "Ishaan Gupta", classGrade: "9", section: "C", kitName: "Arduino Mega Kit", dateIssued: date(subDays(TODAY, 5)), status: "issued" },
];

/* ------------------------------ Inventory -------------------------------- */

function inv(
  id: string,
  name: string,
  category: InventoryItem["category"],
  qty: number,
  reorder: number,
  unit = "nos",
  location = "STEAM Lab 1"
): InventoryItem {
  return { id, schoolId: "sch-dps", name, category, quantity: qty, unit, reorderLevel: reorder, location };
}

export const inventory: InventoryItem[] = [
  inv("inv-1", "Arduino Uno", "machine", 18, 8),
  inv("inv-2", "Servo Motor (SG90)", "tool", 6, 10), // low stock
  inv("inv-3", "DC Motor", "tool", 24, 12),
  inv("inv-4", "Heat Gun", "machine", 4, 2),
  inv("inv-5", "Glue Gun", "tool", 9, 5),
  inv("inv-6", "Scissors", "tool", 32, 15),
  inv("inv-7", "PLA Filament (1kg)", "consumable", 0, 6), // out of stock
  inv("inv-8", "AA Batteries", "consumable", 40, 20),
  inv("inv-9", "Breadboard", "lab_material", 22, 10),
  inv("inv-10", "Jumper Wires (pack)", "consumable", 14, 12),
  inv("inv-11", "RC Plane Kit", "lab_material", 7, 5),
  inv("inv-12", "Wind Tunnel Kit", "lab_material", 3, 4), // low stock
];

/* --------------------------- Material requests --------------------------- */

export const materialRequests: MaterialRequest[] = [
  { id: "mr-1", schoolId: "sch-dps", trainerId: "tr-ravi", date: date(subDays(TODAY, 1)), materialName: "PLA Filament (1kg)", quantity: 4, reason: "Class 8 3D printing module needs restocking", approval: "pending" },
  { id: "mr-2", schoolId: "sch-dps", trainerId: "tr-priya", date: date(subDays(TODAY, 4)), materialName: "Servo Motor (SG90)", quantity: 12, reason: "Robotics session — sensor/actuator lab", approval: "approved" },
  { id: "mr-3", schoolId: "sch-dps", trainerId: "tr-arjun", date: date(subDays(TODAY, 7)), materialName: "Arduino Uno", quantity: 6, reason: "IoT cohort expansion", approval: "rejected" },
];

/* -------------------------------- Lab assets ----------------------------- */

export const labAssets: LabAsset[] = [
  { id: "la-1", schoolId: "sch-dps", name: "Creality Ender 3 V3 — Unit 1", type: "3D Printer", status: "operational", lastServiceDate: date(subDays(TODAY, 21)), notes: "Nozzle replaced" },
  { id: "la-2", schoolId: "sch-dps", name: "Educational Wind Tunnel", type: "Wind Tunnel", status: "operational", lastServiceDate: date(subDays(TODAY, 45)) },
  { id: "la-3", schoolId: "sch-dps", name: "Dobot Magician Robotic Arm", type: "Robotic Arm", status: "maintenance", lastServiceDate: date(subDays(TODAY, 5)), notes: "Axis 4 calibration pending" },
  { id: "la-4", schoolId: "sch-dps", name: "CNC 3018 Pro", type: "CNC Machine", status: "operational", lastServiceDate: date(subDays(TODAY, 60)) },
  { id: "la-5", schoolId: "sch-dps", name: "RC Trainer Plane — Fleet A", type: "RC Plane Kit", status: "down", lastServiceDate: date(subDays(TODAY, 90)), notes: "Servo failure, awaiting part" },
];

export const serviceLogs: ServiceLog[] = [
  { id: "sl-1", assetId: "la-1", date: date(subDays(TODAY, 21)), description: "Replaced worn brass nozzle, recalibrated bed level.", technician: "Ravi Sharma" },
  { id: "sl-2", assetId: "la-3", date: date(subDays(TODAY, 5)), description: "Axis 4 backlash detected, scheduled recalibration.", technician: "OEM Support" },
  { id: "sl-3", assetId: "la-2", date: date(subDays(TODAY, 45)), description: "Cleaned honeycomb screen, verified sensor calibration.", technician: "Priya Nair" },
];

/* ------------------------------ Worksheets ------------------------------- */

export const worksheets: Worksheet[] = [
  {
    id: "ws-1",
    topic: "Wind Tunnel Basics",
    classGrade: "7",
    generatedAt: iso(subDays(TODAY, 2)),
    questions: [
      { id: "ws1-q1", type: "mcq", prompt: "A wind tunnel primarily measures forces of:", options: ["Lift & Drag", "Temperature & Pressure", "Voltage & Current", "Mass & Volume"], answer: "Lift & Drag", marks: 2 },
      { id: "ws1-q2", type: "fill", prompt: "The upward force created by airflow over a wing is called ____.", answer: "lift", marks: 1 },
      { id: "ws1-q3", type: "short", prompt: "Explain why a steeper angle of attack can eventually reduce lift.", marks: 3 },
      { id: "ws1-q4", type: "design", prompt: "Design an airfoil cross-section that maximises lift at low speed. Sketch and label chord, camber and leading edge.", marks: 5 },
    ],
  },
];

/* ----------------------------- Notifications ----------------------------- */

export const notifications: AppNotification[] = [
  { id: "n-1", schoolId: "sch-dps", trainerId: "tr-ravi", title: "Class starts in 15 minutes", body: "Class 8-A • 3D Printing • STEAM Lab 1", channels: ["app", "push"], trigger: "pre_15", createdAt: iso(subDays(TODAY, 0)), read: false },
  { id: "n-2", schoolId: "sch-dps", trainerId: "tr-priya", title: "Low stock alert", body: "Servo Motor (SG90) is below reorder level (6 < 10).", channels: ["app", "email"], trigger: "info", createdAt: iso(subDays(TODAY, 1)), read: false },
  { id: "n-3", schoolId: "sch-dps", trainerId: "tr-ravi", title: "Worksheet generated", body: "Auto-generated worksheet for 'Wind Tunnel Basics'.", channels: ["app"], trigger: "info", createdAt: iso(subDays(TODAY, 2)), read: true },
];

/* --------------------------- Activity tracker ---------------------------- */

export const activityLog: ActivityLogRow[] = sessions
  .filter((s) => s.state !== "pending")
  .slice(0, 18)
  .map((s, idx) => ({
    id: `al-${idx}`,
    serialNumber: idx + 1,
    date: date(new Date(s.start)),
    trainerId: s.trainerId,
    classGrade: s.classGrade,
    section: s.section,
    topic: s.topic,
    sessionStatus: s.state,
    kitTakeaway: s.activity.includes("Robotics") ? "Robotics Starter Kit ×6" : s.activity.includes("Aero") ? "Wind Tunnel Kit ×3" : "—",
    materialsRequired: s.activity.includes("3D") ? "PLA Filament, Glue Gun" : "Breadboard, Jumper Wires",
    mediaLink: `https://drive.aerobay.in/media/${s.id}`,
  }));

/* ------------------------------ Daily report ----------------------------- */

export const dailyReports: DailyReport[] = [
  {
    id: "dr-1",
    date: date(subDays(TODAY, 1)),
    trainerId: "tr-ravi",
    greeting: "Good Afternoon Sir/Ma'am",
    classesAllotted: 3,
    classesConducted: 3,
    activitiesConducted: ["Introduction to STEAM", "3D Printing — CAD Modelling"],
    learningOutcomes: [
      "Define STEAM and identify its five disciplines.",
      "Model a simple bracket in Tinkercad and export an STL.",
    ],
    remarks: "All classes conducted as scheduled. Class 8-A needs an extra session on infill settings.",
  },
];
