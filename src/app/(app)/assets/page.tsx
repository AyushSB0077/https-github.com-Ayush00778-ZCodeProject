"use client";
import { Cpu, Wrench, AlertTriangle, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { useStore } from "@/lib/store/engine";
import { cn } from "@/lib/utils";

const STATUS_VARIANT: Record<string, "success" | "warning" | "danger"> = { operational: "success", maintenance: "warning", down: "danger" };

export default function AssetsPage() {
  const assets = useStore((s) => s.labAssets);
  const logs = useStore((s) => s.serviceLogs);
  const operational = assets.filter((a) => a.status === "operational").length;
  const maintenance = assets.filter((a) => a.status === "maintenance").length;
  const down = assets.filter((a) => a.status === "down").length;

  return (
    <div className="space-y-6">
      <PageHeader title="STEAM Lab Assets" description="3D Printer, Wind Tunnel, Robotic Arm, CNC, RC Planes — with service records." icon={<Cpu className="h-5 w-5" />} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Operational" value={operational} icon={Cpu} accent="text-success" />
        <StatCard label="Maintenance" value={maintenance} icon={Settings} accent="text-warning" />
        <StatCard label="Down" value={down} icon={AlertTriangle} accent="text-danger" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {assets.map((a) => (
          <Card key={a.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{a.name}</CardTitle>
                <Badge variant={STATUS_VARIANT[a.status]}>{a.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{a.type}</p>
            </CardHeader>
            <CardContent>
              {a.lastServiceDate && <p className="text-xs text-muted-foreground">Last service: {new Date(a.lastServiceDate).toLocaleDateString()}</p>}
              {a.notes && <p className="mt-1 text-xs">{a.notes}</p>}
              <div className="mt-3 space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground">Service logs</p>
                {logs.filter((l) => l.assetId === a.id).map((l) => (
                  <div key={l.id} className="rounded border p-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums text-muted-foreground">{l.date}</span>
                      {l.technician && <Badge variant="secondary" className="text-[10px]">{l.technician}</Badge>}
                    </div>
                    <p className="mt-1">{l.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
