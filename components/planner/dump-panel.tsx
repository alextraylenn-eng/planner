"use client";

import * as React from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PlannerDumpItem } from "@/lib/types";

import { PromoteDialog, type PromoteTaskPayload } from "./promote-dialog";

interface DumpPanelProps {
  items: PlannerDumpItem[];
  inputRef?: React.RefObject<HTMLInputElement>;
  onAdd: (title: string) => void;
  onDelete: (id: string) => void;
  onPromote: (item: PlannerDumpItem, payload: PromoteTaskPayload) => void;
}

export function DumpPanel({ items, inputRef, onAdd, onDelete, onPromote }: DumpPanelProps) {
  const [input, setInput] = React.useState("");
  const [activeItem, setActiveItem] = React.useState<PlannerDumpItem | null>(null);
  const [open, setOpen] = React.useState(false);

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setInput("");
  };

  const handlePromote = (item: PlannerDumpItem) => {
    setActiveItem(item);
    setOpen(true);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Dump Box</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Brain dump something and press enter"
          />
          <Button type="submit" size="sm">
            Add
          </Button>
        </form>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/80 p-4 shadow-sm">
              <div className="flex-1">
                <p className="font-medium">{item.title}</p>
                {item.notes && <p className="text-xs text-muted-foreground">{item.notes}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => handlePromote(item)}>
                  <ArrowUpRight className="mr-1 h-4 w-4" /> Promote
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-sm text-muted-foreground">Nothing in the dump box.</p>}
        </div>
      </CardContent>
      <PromoteDialog
        item={activeItem}
        open={open}
        onOpenChange={(state) => {
          setOpen(state);
          if (!state) {
            setActiveItem(null);
          }
        }}
        onSubmit={(payload) => {
          if (!activeItem) return;
          onPromote(activeItem, payload);
          setOpen(false);
          setActiveItem(null);
        }}
      />
    </Card>
  );
}
