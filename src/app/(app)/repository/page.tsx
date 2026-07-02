"use client";
import { FolderOpen, Download, Eye, Upload, FileText, Video, Image as ImageIcon, Presentation } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { useStore } from "@/lib/store/engine";
import { cn } from "@/lib/utils";
import type { Resource, ResourceType } from "@/lib/types";

const TYPE_ICON: Record<ResourceType, React.ElementType> = {
  ppt: Presentation,
  pdf: FileText,
  video: Video,
  image: ImageIcon,
  worksheet: FileText,
};
const TYPE_COLOR: Record<ResourceType, string> = {
  ppt: "text-danger",
  pdf: "text-brand-500",
  video: "text-purple-500",
  image: "text-success",
  worksheet: "text-warning",
};

/** Group resources by "Class {n} — {activity}" for the tree view. */
function groupByActivity(resources: Resource[]): { label: string; items: Resource[] }[] {
  const map = new Map<string, Resource[]>();
  for (const r of resources) {
    const key = `Class ${r.classGrade} — ${r.activity}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(r);
  }
  return Array.from(map.entries()).map(([label, items]) => ({ label, items }));
}

export default function RepositoryPage() {
  const resources = useStore((s) => s.resources);
  const groups = groupByActivity(resources);

  return (
    <div className="space-y-6">
      <PageHeader
        title="PPT Repository"
        description="Resources by class → activity → session. Upload, preview, download, version history."
        icon={<FolderOpen className="h-5 w-5" />}
        actions={<Button className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>}
      />
      {groups.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No resources" description="Upload PPTs, PDFs, videos and worksheets." />
      ) : (
        groups.map(({ label, items }) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <p className="mb-3 text-base font-semibold">{label}</p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((r) => {
                  const Icon = TYPE_ICON[r.type];
                  return (
                    <div key={r.id} className="flex items-start gap-3 rounded-lg border p-3">
                      <div className={cn("mt-0.5", TYPE_COLOR[r.type])}><Icon className="h-5 w-5" /></div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{r.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px] capitalize">{r.type}</Badge>
                          <span className="text-[10px] text-muted-foreground">v{r.versions.length}</span>
                        </div>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {r.versions.length > 0 && `Last: ${new Date(r.versions[0].uploadedAt).toLocaleDateString()}`}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7"><Eye className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7"><Download className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
