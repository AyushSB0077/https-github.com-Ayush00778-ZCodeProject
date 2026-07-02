"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plane, ShieldCheck, GraduationCap, Users, Wrench, ArrowRight } from "lucide-react";
import { useAuth, ROLE_LABELS } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Role } from "@/lib/types";

const ROLE_CARDS: { role: Role; icon: React.ElementType; desc: string; accent: string }[] = [
  { role: "trainer", icon: Wrench, desc: "Conduct sessions, mark attendance, generate reports", accent: "from-amber-400 to-amber-600" },
  { role: "coordinator", icon: Users, desc: "Manage timetable, curriculum, kits & inventory", accent: "from-emerald-400 to-emerald-600" },
  { role: "principal", icon: GraduationCap, desc: "School-wide visibility — read-only oversight", accent: "from-purple-400 to-purple-600" },
  { role: "super_admin", icon: ShieldCheck, desc: "Full platform control across all schools", accent: "from-brand-400 to-brand-600" },
];

export default function LoginPage() {
  const { user, signInWithRole, signInWithEmail } = useAuth();
  const router = useRouter();
  const [email, setEmail] = React.useState("");

  React.useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const pick = (role: Role) => {
    signInWithRole(role);
    router.replace("/dashboard");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = signInWithEmail(email.trim());
    if (u) router.replace("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Brand panel */}
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-8 text-white lg:p-12">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 60%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Plane className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-bold">AeroBay</p>
            <p className="text-sm text-white/70">STEAM Web</p>
          </div>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-3xl font-bold leading-tight lg:text-4xl">
            One platform for the entire STEAM learning ecosystem.
          </h1>
          <p className="mt-3 text-white/80">
            Timetable, curriculum, attendance, kits, inventory, lab assets, AI worksheets,
            and daily/weekly/monthly reports — all interconnected in real time.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["ERP", "LMS", "Curriculum", "Inventory", "Analytics"].map((t) => (
              <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
                {t}
              </span>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} AeroBay EduTech. Demo environment.
        </p>
      </div>

      {/* Login panel */}
      <div className="flex w-full items-center justify-center bg-background p-6 lg:w-[480px] lg:p-10">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to continue to your dashboard.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@aerobay.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Sign in <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or pick a demo role</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid gap-2">
            {ROLE_CARDS.map(({ role, icon: Icon, desc, accent }) => (
              <button
                key={role}
                onClick={() => pick(role)}
                className="group flex items-center gap-3 rounded-lg border bg-card p-3 text-left transition-all hover:border-primary hover:shadow-sm"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${accent} text-white`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{ROLE_LABELS[role]}</p>
                  <p className="truncate text-xs text-muted-foreground">{desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>

          <Card className="mt-6 bg-muted/40 p-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Note:</span> This demo uses a
            self-contained data layer. Google Login / Firebase / Firestore are wired behind
            a repository interface — add credentials to go live.
          </Card>
        </div>
      </div>
    </div>
  );
}
