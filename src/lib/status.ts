/**
 * Status rules — the canonical GREEN / YELLOW / RED logic.
 *
 * From the spec:
 *  - Curriculum:  conducted > allocated → RED,  < → YELLOW,  == → GREEN
 *  - Sessions/Dashboard: completed → GREEN, in_progress → YELLOW, else RED
 *  - Inventory:   out (0) → RED,  low (< reorder) → YELLOW,  else GREEN
 *  - Kits:        issued → GREEN,  pending → RED
 */
import type {
  CurriculumItem,
  InventoryItem,
  KitTransaction,
  SessionState,
  Status,
} from "./types";

export const curriculumStatus = (c: CurriculumItem): Status => {
  if (c.sessionsConducted > c.sessionsAllocated) {
    return { level: "danger", label: "Exceeded" };
  }
  if (c.sessionsConducted < c.sessionsAllocated) {
    return { level: "warning", label: "In Progress" };
  }
  return { level: "success", label: "Completed" };
};

export const curriculumProgress = (c: CurriculumItem): number => {
  if (c.sessionsAllocated === 0) return 0;
  return Math.min(
    100,
    Math.round((c.sessionsConducted / c.sessionsAllocated) * 100)
  );
};

export const sessionStatus = (state: SessionState): Status => {
  switch (state) {
    case "completed":
      return { level: "success", label: "Completed" };
    case "in_progress":
      return { level: "warning", label: "In Progress" };
    case "missed":
      return { level: "danger", label: "Missed" };
    default:
      return { level: "danger", label: "Pending" };
  }
};

export const inventoryStatus = (i: InventoryItem): Status => {
  if (i.quantity <= 0) return { level: "danger", label: "Out of Stock" };
  if (i.quantity <= i.reorderLevel)
    return { level: "warning", label: "Low Stock" };
  return { level: "success", label: "Available" };
};

export const kitStatus = (k: KitTransaction): Status => {
  switch (k.status) {
    case "issued":
      return { level: "success", label: "Issued" };
    case "returned":
      return { level: "warning", label: "Returned" };
    default:
      return { level: "danger", label: "Pending" };
  }
};

/**
 * Period tracker status — same conduct-vs-allocation rule as curriculum,
 * applied to period tallies. Returns RED when exceeded, YELLOW when behind,
 * GREEN when on-schedule (conducted == allotted) — matches the spec.
 */
export const periodStatus = (
  allotted: number,
  conducted: number
): Status => {
  if (conducted > allotted) return { level: "danger", label: "Over" };
  if (conducted < allotted) return { level: "warning", label: "Behind" };
  return { level: "success", label: "On Track" };
};
