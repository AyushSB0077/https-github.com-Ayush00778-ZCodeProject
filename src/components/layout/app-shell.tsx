"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Plane,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NAV_GROUPS, itemsForRole } from "./nav";
import { NotificationCenter } from "./notification-center";
import { useAuth, ROLE_LABELS } from "@/components/providers/auth-provider";
import { useStore } from "@/lib/store/engine";
import type { Role } from "@/lib/types";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const ROLE_BADGE: Record<Role, string> = {
  super_admin: "bg-brand-100 text-brand-700",
  principal: "bg-purple-100 text-purple-700",
  coordinator: "bg-emerald-100 text-emerald-700",
  trainer: "bg-amber-100 text-amber-700",
};

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role ?? "trainer";
  const items = itemsForRole(role);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
          <Plane className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold">AeroBay</p>
          <p className="text-[11px] text-muted-foreground">STEAM Web</p>
        </div>
      </div>
      <Separator />
      <nav className="flex-1 space-y-5 overflow-y-auto scrollbar-thin px-3 py-4">
        {NAV_GROUPS.map((group) => {
          const groupItems = items.filter((i) => i.group === group.id);
          if (groupItems.length === 0) return null;
          return (
            <div key={group.id}>
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {groupItems.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
      <Separator />
      <div className="p-3">
        <div className="rounded-lg bg-gradient-to-br from-brand-50 to-brand-100 p-3 dark:from-brand-950 dark:to-brand-900">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Real-time sync active
          </p>
          <p className="mt-1 text-[11px] text-brand-700/70 dark:text-brand-300/70">
            All modules stay interconnected automatically.
          </p>
        </div>
      </div>
    </div>
  );
}

function LiveClock() {
  const [now, setNow] = React.useState(new Date());
  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hidden items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 text-sm md:flex">
      <span className="font-medium tabular-nums">
        {now.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
      </span>
      <span className="text-muted-foreground">·</span>
      <span className="tabular-nums text-primary">
        {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
      </span>
    </div>
  );
}

function UserMenu() {
  const { user, signOut, signInWithRole } = useAuth();
  const users = useStore((s) => s.users);
  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-primary/10 text-[11px] text-primary">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="hidden text-left leading-tight sm:block">
            <p className="text-xs font-semibold">{user.name}</p>
            <p className="text-[10px] text-muted-foreground">{ROLE_LABELS[user.role]}</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Signed in as</span>
          <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", ROLE_BADGE[user.role])}>
            {ROLE_LABELS[user.role]}
          </span>
        </DropdownMenuLabel>
        <div className="px-2 py-1.5">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs">Demo: switch role</DropdownMenuLabel>
        {users.map((u) => (
          <DropdownMenuItem
            key={u.id}
            onClick={() => signInWithRole(u.role)}
            disabled={u.id === user.id}
            className="gap-2"
          >
            <UserRound className="h-3.5 w-3.5" />
            <span>{ROLE_LABELS[u.role]}</span>
            {u.id === user.id && (
              <Badge variant="secondary" className="ml-auto text-[10px]">current</Badge>
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="gap-2 text-danger focus:text-danger">
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-card shadow-xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b bg-card px-4 lg:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Plane className="h-5 w-5" />
          </Button>
          <LiveClock />
          <div className="ml-auto flex items-center gap-1.5">
            <NotificationCenter />
            <UserMenu />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto scrollbar-thin p-4 lg:p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
