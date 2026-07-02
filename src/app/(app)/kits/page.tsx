"use client";
import * as React from "react";
import { PackageCheck, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { useStore } from "@/lib/store/engine";
import { kitStatus } from "@/lib/status";
import type { KitTransaction } from "@/lib/types";

export default function KitsPage() {
  const store = useStore();
  const kits = store.kits;
  const issued = kits.filter((k) => k.status === "issued").length;
  const pending = kits.filter((k) => k.status === "pending").length;
  const returned = kits.filter((k) => k.status === "returned").length;
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ studentName: "", classGrade: "6", section: "A", kitName: "" });

  return (
    <div className="space-y-6">
      <PageHeader title="Kit Takeaway Management" description="Class-wise and student-wise kit tracking." icon={<PackageCheck className="h-5 w-5" />} actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" /> Add Kit</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add kit transaction</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5"><Label>Student</Label><Input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Class</Label><Input value={form.classGrade} onChange={(e) => setForm({ ...form, classGrade: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Section</Label><Input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} /></div>
              <div className="col-span-2 space-y-1.5"><Label>Kit Name</Label><Input value={form.kitName} onChange={(e) => setForm({ ...form, kitName: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => { store.addKit({ ...form, status: "pending" }); setOpen(false); setForm({ studentName: "", classGrade: "6", section: "A", kitName: "" }); }}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      } />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Kits" value={kits.length} icon={PackageCheck} />
        <StatCard label="Issued" value={issued} icon={CheckCircle2} accent="text-success" />
        <StatCard label="Pending" value={pending} icon={AlertCircle} accent="text-danger" />
        <StatCard label="Returned" value={returned} icon={PackageCheck} />
      </div>
      <Card>
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Student</TableHead><TableHead>Class</TableHead><TableHead>Kit</TableHead><TableHead>Issued</TableHead><TableHead>Returned</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kits.map((k) => {
                const st = kitStatus(k);
                return (
                  <TableRow key={k.id}>
                    <TableCell className="font-medium">{k.studentName}</TableCell>
                    <TableCell>{k.classGrade}-{k.section}</TableCell>
                    <TableCell>{k.kitName}</TableCell>
                    <TableCell className="text-xs">{k.dateIssued ? new Date(k.dateIssued).toLocaleDateString() : "—"}</TableCell>
                    <TableCell className="text-xs">{k.dateReturned ? new Date(k.dateReturned).toLocaleDateString() : "—"}</TableCell>
                    <TableCell><Badge variant={st.level === "success" ? "success" : st.level === "warning" ? "warning" : "danger"}>{st.label}</Badge></TableCell>
                    <TableCell className="text-right">
                      {k.status === "pending" && <Button size="sm" variant="outline" onClick={() => store.issueKit(k.id)}>Issue</Button>}
                      {k.status === "issued" && <Button size="sm" variant="outline" onClick={() => store.returnKit(k.id)}>Return</Button>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
