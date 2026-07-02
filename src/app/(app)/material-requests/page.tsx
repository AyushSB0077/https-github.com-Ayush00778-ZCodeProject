"use client";
import { PackageOpen, Plus, Check, X, Copy, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { useStore } from "@/lib/store/engine";
import * as React from "react";

export default function MaterialRequestsPage() {
  const store = useStore();
  const requests = store.materialRequests;
  const trainers = store.trainers;
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ materialName: "", quantity: 1, reason: "" });
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const copyMail = (req: typeof requests[number]) => {
    const body = `Subject: Material Request — ${req.materialName}\n\nTrainer: ${trainers.find(t => t.id === req.trainerId)?.name ?? "—"}\nDate: ${req.date}\nMaterial: ${req.materialName}\nQuantity: ${req.quantity}\nReason: ${req.reason}`;
    navigator.clipboard.writeText(body);
    setCopiedId(req.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Material Request System" description="Submit requests, track approval, copy or send email." icon={<PackageOpen className="h-5 w-5" />} actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" /> New Request</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New material request</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Material</Label><Input value={form.materialName} onChange={(e) => setForm({ ...form, materialName: e.target.value })} /></div>
              <div className="w-32 space-y-1.5"><Label>Quantity</Label><Input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Reason</Label><Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => { store.addMaterialRequest({ ...form, date: new Date().toISOString().slice(0, 10), trainerId: store.currentTrainerId }); setOpen(false); setForm({ materialName: "", quantity: 1, reason: "" }); }}>Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      } />
      <Card>
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Date</TableHead><TableHead>Material</TableHead><TableHead className="text-center">Qty</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="text-xs tabular-nums">{r.date}</TableCell>
                  <TableCell className="font-medium">{r.materialName}</TableCell>
                  <TableCell className="text-center">{r.quantity}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">{r.reason}</TableCell>
                  <TableCell>
                    <Badge variant={r.approval === "approved" ? "success" : r.approval === "rejected" ? "danger" : "warning"} className="capitalize">{r.approval}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {r.approval === "pending" && (
                        <>
                          <Button size="sm" variant="outline" className="gap-1 text-xs h-7" onClick={() => copyMail(r)}>
                            <Copy className="h-3 w-3" />{copiedId === r.id ? "Copied!" : "Copy Mail"}
                          </Button>
                          <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 text-success" onClick={() => store.setMaterialApproval(r.id, "approved")}><Check className="h-3 w-3" />Approve</Button>
                          <Button size="sm" variant="ghost" className="gap-1 text-xs h-7 text-danger" onClick={() => store.setMaterialApproval(r.id, "rejected")}><X className="h-3 w-3" />Reject</Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
