"use client";
import * as React from "react";
import {
  Boxes,
  AlertTriangle,
  PackageCheck,
  PackageX,
  Plus,
  Minus,
  Search,
  Wrench,
  Cpu,
  Beaker,
  Flame,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store/engine";
import { inventoryStatus } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { InventoryCategory, InventoryItem } from "@/lib/types";

const CAT_ICONS: Record<InventoryCategory, React.ReactNode> = {
  lab_material: <Beaker className="h-4 w-4 text-brand-500" />,
  tool: <Wrench className="h-4 w-4 text-amber-500" />,
  machine: <Cpu className="h-4 w-4 text-purple-500" />,
  consumable: <Flame className="h-4 w-4 text-danger" />,
};

const CAT_LABEL: Record<InventoryCategory, string> = {
  lab_material: "Lab Materials",
  tool: "Tools",
  machine: "Machines",
  consumable: "Consumables",
};

function CategorySummary({ category, items }: { category: InventoryCategory; items: InventoryItem[] }) {
  const available = items.filter((i) => i.quantity > i.reorderLevel).length;
  const low = items.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length;
  const out = items.filter((i) => i.quantity <= 0).length;
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          {CAT_ICONS[category]}
          {CAT_LABEL[category]}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1 text-success">{available} available</span>
          {low > 0 && <span className="flex items-center gap-1 text-warning">{low} low</span>}
          {out > 0 && <span className="flex items-center gap-1 text-danger">{out} out</span>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function InventoryPage() {
  const store = useStore();
  const inventory = store.inventory;
  const notifications = store.notifications;

  const [search, setSearch] = React.useState("");
  const [catFilter, setCatFilter] = React.useState<InventoryCategory | "all">("all");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "available" | "low" | "out">("all");
  const [addOpen, setAddOpen] = React.useState(false);
  const [consumeOpen, setConsumeOpen] = React.useState(false);
  const [consumeId, setConsumeId] = React.useState("");
  const [consumeQty, setConsumeQty] = React.useState(1);

  const [newItem, setNewItem] = React.useState({
    name: "",
    category: "tool" as InventoryCategory,
    quantity: 10,
    unit: "nos",
    reorderLevel: 5,
    location: "STEAM Lab 1",
  });

  const filtered = inventory.filter((item) => {
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (catFilter !== "all" && item.category !== catFilter) return false;
    const st = inventoryStatus(item).level;
    if (statusFilter === "available" && st !== "success") return false;
    if (statusFilter === "low" && st !== "warning") return false;
    if (statusFilter === "out" && st !== "danger") return false;
    return true;
  });

  const totalItems = inventory.length;
  const lowStock = inventory.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length;
  const outOfStock = inventory.filter((i) => i.quantity <= 0).length;
  const lowStockAlerts = notifications.filter(
    (n) => n.title.toLowerCase().includes("stock")
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description="Lab materials, tools, machines, consumables — live stock with low-stock alerts."
        icon={<Boxes className="h-5 w-5" />}
        actions={
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Add Item</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add inventory item</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-1.5">
                  <Label>Name</Label>
                  <Input value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={newItem.category} onValueChange={(v) => setNewItem({ ...newItem, category: v as InventoryCategory })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.keys(CAT_LABEL) as InventoryCategory[]).map((c) => (
                        <SelectItem key={c} value={c}>{CAT_LABEL[c]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Quantity</Label>
                  <Input type="number" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: +e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Unit</Label>
                  <Input value={newItem.unit} onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Reorder Level</Label>
                  <Input type="number" value={newItem.reorderLevel} onChange={(e) => setNewItem({ ...newItem, reorderLevel: +e.target.value })} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                <Button disabled={!newItem.name} onClick={() => { store.addInventoryItem(newItem); setAddOpen(false); setNewItem({ name: "", category: "tool", quantity: 10, unit: "nos", reorderLevel: 5, location: "STEAM Lab 1" }); }}>Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Items" value={totalItems} icon={Boxes} />
        <StatCard label="Available" value={totalItems - lowStock - outOfStock} icon={PackageCheck} accent="text-success" />
        <StatCard label="Low Stock" value={lowStock} icon={AlertTriangle} accent="text-warning" />
        <StatCard label="Out of Stock" value={outOfStock} icon={PackageX} accent="text-danger" />
      </div>

      {/* Category summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(CAT_LABEL) as InventoryCategory[]).map((cat) => (
          <CategorySummary key={cat} category={cat} items={inventory.filter((i) => i.category === cat)} />
        ))}
      </div>

      {/* Alerts */}
      {lowStockAlerts.length > 0 && (
        <Card className="border-warning/40 bg-warning/5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-warning">
              <AlertTriangle className="h-4 w-4" /> Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {lowStockAlerts.slice(0, 5).map((n) => (
              <p key={n.id} className="text-xs text-muted-foreground">{n.body}</p>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Filters + table */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search items…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={catFilter} onValueChange={(v) => setCatFilter(v as typeof catFilter)}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {(Object.keys(CAT_LABEL) as InventoryCategory[]).map((c) => (
                  <SelectItem key={c} value={c}>{CAT_LABEL[c]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <EmptyState icon={Boxes} title="No items found" description="Try adjusting your filters." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-center">Quantity</TableHead>
                  <TableHead className="text-center">Reorder Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => {
                  const status = inventoryStatus(item);
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {CAT_ICONS[item.category]}
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-[11px] text-muted-foreground">{item.location ?? "—"}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{CAT_LABEL[item.category]}</TableCell>
                      <TableCell className="text-center">
                        <span className={cn("text-lg font-bold tabular-nums",
                          status.level === "danger" && "text-danger",
                          status.level === "warning" && "text-warning",
                        )}>
                          {item.quantity}
                        </span>
                        <span className="text-xs text-muted-foreground"> {item.unit ?? ""}</span>
                      </TableCell>
                      <TableCell className="text-center tabular-nums text-muted-foreground">{item.reorderLevel}</TableCell>
                      <TableCell><StatusBadge status={status} /></TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          disabled={item.quantity <= 0}
                          onClick={() => { setConsumeId(item.id); setConsumeQty(1); setConsumeOpen(true); }}
                        >
                          <Minus className="h-3 w-3" /> Consume
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Consume dialog */}
      <Dialog open={consumeOpen} onOpenChange={setConsumeOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Consume Inventory</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm">
              Consuming from: <span className="font-medium">{inventory.find((i) => i.id === consumeId)?.name}</span>
            </p>
            <div className="space-y-1.5">
              <Label>Quantity</Label>
              <Input type="number" min={1} value={consumeQty} onChange={(e) => setConsumeQty(Math.max(1, +e.target.value))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConsumeOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => {
              store.consumeInventory(consumeId, consumeQty);
              setConsumeOpen(false);
            }}>
              Consume {consumeQty}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
