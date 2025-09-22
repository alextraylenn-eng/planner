"use client";

import { motion } from "framer-motion";
import { format } from "date-fns";
import { parseISO } from "date-fns";
import { MoreHorizontal, Play, Timer, Trash2 } from "lucide-react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { PlannerTask } from "@/lib/types";

interface TaskCardProps {
  task: PlannerTask;
  onToggleDone?: (task: PlannerTask, done: boolean) => void;
  onMoveTo?: (task: PlannerTask, destination: "ON" | "PRIORITY" | "SHOULD_COULD") => void;
  onDelete?: (task: PlannerTask) => void;
  onStartNow?: (task: PlannerTask) => void;
  showTime?: boolean;
  isDragging?: boolean;
}

function renderTime(task: PlannerTask) {
  if (!task.start) return null;
  const start = parseISO(task.start);
  const time = format(start, "HH:mm");
  const parts = [time];
  if (task.durationMin) {
    parts.push(`${task.durationMin}m`);
  }
  return (
    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      <Timer className="h-3.5 w-3.5" />
      <span>{parts.join(" · ")}</span>
    </div>
  );
}

export function TaskCard({ task, onToggleDone, onMoveTo, onDelete, onStartNow, showTime, isDragging }: TaskCardProps) {
  const done = task.status === "DONE";

  return (
    <motion.div
      layout
      data-done={done}
      className={cn(
        "relative rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm shadow-sm transition",
        "hover:border-primary/60 hover:shadow-md",
        isDragging && "border-dashed opacity-80",
        done && "bg-muted/50"
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={done}
          onCheckedChange={(checked) => onToggleDone?.(task, Boolean(checked))}
          aria-label={done ? "Mark as not done" : "Mark task done"}
        />
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              {showTime && renderTime(task)}
              <p className="font-medium leading-snug">{task.title}</p>
              {task.description && (
                <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => onMoveTo?.(task, "ON")}>Move to On</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onMoveTo?.(task, "PRIORITY")}>
                  Move to Priority
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onMoveTo?.(task, "SHOULD_COULD")}>
                  Move to Should/Could
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => onStartNow?.(task)}>
                  <Play className="mr-2 h-3.5 w-3.5" /> Start now
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => onDelete?.(task)}
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {task.energy && <Badge variant="secondary">Energy: {task.energy}</Badge>}
            {task.context && <Badge variant="outline">@{task.context}</Badge>}
            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                #{tag}
              </Badge>
            ))}
            {task.bucket === "PRIORITY" && task.status !== "ON" && (
              <Badge variant="success">Priority</Badge>
            )}
            {task.bucket === "SHOULD_COULD" && <Badge variant="outline">Should/Could</Badge>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
