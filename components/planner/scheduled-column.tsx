"use client";

import * as React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SortableTaskCard } from "@/components/planner/sortable-task-card";
import type { PlannerTask } from "@/lib/types";

interface ScheduledColumnProps {
  droppableId: string;
  tasks: PlannerTask[];
  quickInput: string;
  inputRef?: React.RefObject<HTMLInputElement>;
  onQuickInputChange: (value: string) => void;
  onQuickAdd: () => void;
  onToggleDone: (task: PlannerTask, done: boolean) => void;
  onMoveTo: (task: PlannerTask, destination: "ON" | "PRIORITY" | "SHOULD_COULD") => void;
  onDelete: (task: PlannerTask) => void;
  onStartNow: (task: PlannerTask) => void;
}

export function ScheduledColumn({
  droppableId,
  tasks,
  quickInput,
  inputRef,
  onQuickInputChange,
  onQuickAdd,
  onToggleDone,
  onMoveTo,
  onDelete,
  onStartNow,
}: ScheduledColumnProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onQuickAdd();
  };

  const { setNodeRef, isOver } = useDroppable({ id: droppableId });

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Scheduled (with time)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            ref={inputRef}
            value={quickInput}
            onChange={(event) => onQuickInputChange(event.target.value)}
            placeholder="10:30 Write lab summary 30m #BIOL112 @UNI"
          />
          <Button type="submit" size="sm" className="shrink-0">
            <Plus className="mr-1 h-4 w-4" /> Add
          </Button>
        </form>
        <div ref={setNodeRef} className={"space-y-3" + (isOver ? " ring-2 ring-primary/40 rounded-2xl p-2" : "")}>
          <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                showTime
                onToggleDone={onToggleDone}
                onMoveTo={onMoveTo}
                onDelete={onDelete}
                onStartNow={onStartNow}
              />
            ))}
          </SortableContext>
          {tasks.length === 0 && <p className="text-sm text-muted-foreground">No scheduled tasks yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
