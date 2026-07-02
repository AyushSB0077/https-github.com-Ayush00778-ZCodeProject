import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  FolderOpen,
  FileText,
  Newspaper,
  UserCog,
  Gauge,
  PackageCheck,
  ClipboardList,
  PackageOpen,
  Boxes,
  CalendarCheck,
  Cpu,
  BarChart3,
  Eye,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Roles allowed to see this item. Empty = all roles. */
  roles: Role[];
  group: "core" | "operations" | "assets" | "insights";
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "STEAM Dashboard", icon: LayoutDashboard, roles: [], group: "core" },
  { href: "/timetable", label: "Timetable", icon: CalendarDays, roles: [], group: "core" },
  { href: "/curriculum", label: "Curriculum Tracker", icon: BookOpen, roles: [], group: "core" },
  { href: "/repository", label: "PPT Repository", icon: FolderOpen, roles: [], group: "core" },
  { href: "/worksheets", label: "AI Worksheets", icon: Sparkles, roles: [], group: "core" },

  { href: "/reports/daily", label: "Daily Report", icon: FileText, roles: [], group: "operations" },
  { href: "/reports/weekly", label: "Weekly Report", icon: Newspaper, roles: [], group: "operations" },
  { href: "/reports/monthly", label: "Monthly Report", icon: FileText, roles: [], group: "operations" },
  { href: "/trainer", label: "Trainer Dashboard", icon: UserCog, roles: [], group: "operations" },
  { href: "/periods", label: "Period Tracker", icon: Gauge, roles: [], group: "operations" },
  { href: "/kits", label: "Kit Takeaway", icon: PackageCheck, roles: [], group: "operations" },
  { href: "/activity-tracker", label: "Activity Tracker", icon: ClipboardList, roles: [], group: "operations" },
  { href: "/material-requests", label: "Material Requests", icon: PackageOpen, roles: [], group: "operations" },
  { href: "/attendance", label: "Attendance", icon: CalendarCheck, roles: [], group: "operations" },

  { href: "/inventory", label: "Inventory", icon: Boxes, roles: [], group: "assets" },
  { href: "/assets", label: "STEAM Lab Assets", icon: Cpu, roles: [], group: "assets" },

  { href: "/analytics", label: "Analytics", icon: BarChart3, roles: [], group: "insights" },
  { href: "/principal", label: "Principal View", icon: Eye, roles: ["super_admin", "principal"], group: "insights" },
];

export const NAV_GROUPS: { id: NavItem["group"]; label: string }[] = [
  { id: "core", label: "Core" },
  { id: "operations", label: "Operations" },
  { id: "assets", label: "Assets & Inventory" },
  { id: "insights", label: "Insights" },
];

/** Items a given role is allowed to navigate to. */
export function itemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((i) => i.roles.length === 0 || i.roles.includes(role));
}
