"use client";

import * as React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SortableTaskCard } from "@/components/planner/sortable-task-card";
import type { PlannerTask } from "@/lib/types";

interface TaskColumnProps {
  droppableId: string;
  title: string;
  tasks: PlannerTask[];
  onToggleDone: (task: PlannerTask, done: boolean) => void;
  onMoveTo: (task: PlannerTask, destination: "ON" | "PRIORITY" | "SHOULD_COULD") => void;
  onDelete: (task: PlannerTask) => void;
  onStartNow: (task: PlannerTask) => void;
  quickPlaceholder?: string;
  quickInput?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
  onQuickInputChange?: (value: string) => void;
  onQuickAdd?: () => void;
}

export function TaskColumn({
  droppableId,
  title,
  tasks,
  onToggleDone,
  onMoveTo,
  onDelete,
  onStartNow,
  quickPlaceholder,
  quickInput,
  inputRef,
  onQuickInputChange,
  onQuickAdd,
}: TaskColumnProps) {
  const handleSubmit = (event: React.FormEvent) => {
    if (!onQuickAdd) return;
    event.preventDefault();
    onQuickAdd();
  };

  const { setNodeRef, isOver } = useDroppable({ id: droppableId });

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {onQuickAdd && onQuickInputChange && (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Input
              ref={inputRef}
              value={quickInput}
              onChange={(event) => onQuickInputChange(event.target.value)}
              placeholder={quickPlaceholder}
            />
            <Button type="submit" size="sm">
              Add
            </Button>
          </form>
        )}
        <div ref={setNodeRef} className={"space-y-3" + (isOver ? " ring-2 ring-primary/40 rounded-2xl p-2" : "")}>
          <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                onToggleDone={onToggleDone}
                onMoveTo={onMoveTo}
                onDelete={onDelete}
                onStartNow={onStartNow}
              />
            ))}
          </SortableContext>
          {tasks.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
