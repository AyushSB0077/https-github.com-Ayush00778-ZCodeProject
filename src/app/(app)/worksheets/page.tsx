"use client";
import * as React from "react";
import {
  Sparkles,
  FileText,
  Type,
  ListChecks,
  Pencil,
  Lightbulb,
  Download,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store/engine";
import { cn } from "@/lib/utils";
import type { QuestionType } from "@/lib/types";

const TYPE_CONFIG: Record<QuestionType, { icon: React.ElementType; label: string; color: string }> = {
  mcq: { icon: ListChecks, label: "Multiple Choice", color: "text-brand-500" },
  fill: { icon: Type, label: "Fill in the Blank", color: "text-success" },
  short: { icon: Pencil, label: "Short Answer", color: "text-warning" },
  design: { icon: Lightbulb, label: "Design Challenge", color: "text-purple-500" },
};

export default function WorksheetsPage() {
  const store = useStore();
  const worksheets = store.worksheets;
  const [topic, setTopic] = React.useState("");
  const [grade, setGrade] = React.useState("7");

  const uniqueTopics = Array.from(
    new Set(store.curriculum.map((c) => c.topic))
  ).sort();

  const handleGenerate = () => {
    if (!topic.trim()) return;
    store.generateWorksheet(topic.trim(), grade);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Worksheet Generator"
        description="Generate MCQ, fill-in-the-blank, short answer, and design challenge questions instantly from any topic."
        icon={<Sparkles className="h-5 w-5" />}
      />

      {/* Generator card */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Generate Worksheet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[240px] space-y-1.5">
              <Label>Topic</Label>
              <Input
                placeholder="e.g. Wind Tunnel, Robotics Sensors…"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                list="topic-suggestions"
              />
              <datalist id="topic-suggestions">
                {uniqueTopics.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>
            <div className="w-24 space-y-1.5">
              <Label>Class</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["6","7","8","9","10"].map((g) => (
                    <SelectItem key={g} value={g}>Class {g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                className="gap-2"
                disabled={!topic.trim()}
                onClick={handleGenerate}
              >
                <Sparkles className="h-4 w-4" /> Generate
              </Button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["mcq", "fill", "short", "design"].map((type) => {
              const cfg = TYPE_CONFIG[type as QuestionType];
              return (
                <Badge key={type} variant="secondary" className="gap-1">
                  <cfg.icon className={cn("h-3 w-3", cfg.color)} />
                  {cfg.label}
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Generated worksheets */}
      {worksheets.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No worksheets yet"
          description="Enter a topic above and click Generate to create a worksheet."
        />
      ) : (
        <div className="space-y-6">
          {worksheets.map((ws) => (
            <Card key={ws.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      {ws.topic}
                    </CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Class {ws.classGrade} · {ws.questions.length} questions · Generated {new Date(ws.generatedAt).toLocaleString()}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1">
                    <Download className="h-3.5 w-3.5" /> PDF
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {ws.questions.map((q) => {
                  const cfg = TYPE_CONFIG[q.type];
                  const Icon = cfg.icon;
                  return (
                    <div key={q.id} className="rounded-lg border p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={cn("h-4 w-4", cfg.color)} />
                        <Badge variant="secondary" className="gap-1">
                          {cfg.label}
                        </Badge>
                        <span className="ml-auto text-xs text-muted-foreground">{q.marks} marks</span>
                      </div>
                      <p className="text-sm font-medium">{q.prompt}</p>
                      {q.type === "mcq" && q.options && (
                        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                          {q.options.map((opt, i) => (
                            <div
                              key={i}
                              className={cn(
                                "rounded-md border px-3 py-2 text-sm",
                                opt === q.answer && "border-success bg-success/10 text-success font-medium"
                              )}
                            >
                              {String.fromCharCode(65 + i)}. {opt}
                            </div>
                          ))}
                        </div>
                      )}
                      {q.type === "fill" && (
                        <div className="mt-2 rounded-md border border-dashed bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                          Answer: <span className="font-medium text-foreground">{q.answer}</span>
                        </div>
                      )}
                      {(q.type === "short" || q.type === "design") && (
                        <div className="mt-2 rounded-md border border-dashed bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                          {q.type === "design" ? "Design/creative response" : "Written response expected"}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className="flex items-center justify-between border-t pt-3">
                  <p className="text-sm font-medium">Total: {ws.questions.reduce((a, q) => a + q.marks, 0)} marks</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-1">
                      <Download className="h-3.5 w-3.5" /> Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
