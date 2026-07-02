"use client";
import { BarChart3, TrendingUp, Users, Boxes, PackageCheck, UserCog } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { useStore } from "@/lib/store/engine";
import { curriculumStatus } from "@/lib/status";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, RadialBarChart, RadialBar,
} from "recharts";
import { StatusBadge } from "@/components/shared/status-badge";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

export default function AnalyticsPage() {
  const store = useStore();

  // Sessions conducted per trainer
  const trainerData = store.trainers.map((t) => ({
    name: t.name.split(" ")[0],
    allotted: t.sessionsAllotted,
    completed: t.sessionsCompleted,
  }));

  // Curriculum completion by status
  const curByStatus = [
    { name: "Completed", value: store.curriculum.filter((c) => curriculumStatus(c).level === "success").length },
    { name: "In Progress", value: store.curriculum.filter((c) => curriculumStatus(c).level === "warning").length },
    { name: "Exceeded", value: store.curriculum.filter((c) => curriculumStatus(c).level === "danger").length },
  ].filter((d) => d.value > 0);

  // Inventory by status
  const invByStatus = [
    { name: "Available", value: store.inventory.filter((i) => i.quantity > i.reorderLevel).length },
    { name: "Low Stock", value: store.inventory.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length },
    { name: "Out of Stock", value: store.inventory.filter((i) => i.quantity <= 0).length },
  ].filter((d) => d.value > 0);

  // Kit usage
  const kitData = [
    { name: "Issued", value: store.kits.filter((k) => k.status === "issued").length },
    { name: "Pending", value: store.kits.filter((k) => k.status === "pending").length },
    { name: "Returned", value: store.kits.filter((k) => k.status === "returned").length },
  ].filter((d) => d.value > 0);

  // Sessions over last 7 days (trend)
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const daySess = store.sessions.filter((s) => s.start.slice(0, 10) === ds);
    last7.push({
      day: d.toLocaleDateString(undefined, { weekday: "short" }),
      conducted: daySess.filter((s) => s.state === "completed").length,
      allotted: daySess.length,
    });
  }

  // Trainer productivity
  const productivity = store.trainers.map((t) => ({
    name: t.name.split(" ")[0],
    rate: t.sessionsAllotted === 0 ? 0 : Math.round((t.sessionsCompleted / t.sessionsAllotted) * 100),
    fill: "#1d66f5",
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics Dashboard" description="Sessions, attendance, curriculum, kits, inventory & trainer productivity." icon={<BarChart3 className="h-5 w-5" />} />

      {/* Row 1: Sessions trend + trainer sessions */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4" /> Sessions — Last 7 Days</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={last7}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="allotted" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" name="Allotted" />
                <Line type="monotone" dataKey="conducted" stroke="#22c55e" strokeWidth={2.5} name="Conducted" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><UserCog className="h-4 w-4" /> Trainer Sessions</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={trainerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="allotted" fill="#cbd5e1" name="Allotted" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="#1d66f5" name="Completed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Pie charts */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Curriculum Completion</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={curByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {curByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-3 text-xs">
              {curByStatus.map((d, i) => (
                <span key={d.name} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                  {d.name}: {d.value}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Inventory Status</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={invByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {invByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-3 text-xs">
              {invByStatus.map((d, i) => (
                <span key={d.name} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                  {d.name}: {d.value}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Kit Usage</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={kitData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {kitData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-3 text-xs">
              {kitData.map((d, i) => (
                <span key={d.name} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                  {d.name}: {d.value}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Trainer productivity radial */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users className="h-4 w-4" /> Trainer Productivity</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <RadialBarChart innerRadius="20%" outerRadius="90%" data={productivity} startAngle={90} endAngle={-270}>
              <RadialBar background dataKey="rate" cornerRadius={6} />
              <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
            </RadialBarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
