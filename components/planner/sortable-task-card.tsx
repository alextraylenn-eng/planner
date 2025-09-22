"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";

import type { PlannerTask } from "@/lib/types";

import { TaskCard } from "./task-card";

interface SortableTaskCardProps {
  task: PlannerTask;
  onToggleDone?: (task: PlannerTask, done: boolean) => void;
  onMoveTo?: (task: PlannerTask, destination: "ON" | "PRIORITY" | "SHOULD_COULD") => void;
  onDelete?: (task: PlannerTask) => void;
  onStartNow?: (task: PlannerTask) => void;
  showTime?: boolean;
}

export function SortableTaskCard(props: SortableTaskCardProps) {
  const { task } = props;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard {...props} isDragging={isDragging} />
    </div>
  );
}
