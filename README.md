# Planner Project Complete Code Listing

This README aggregates the contents of every tracked file in the repository for reference.

## `.env`

```
DATABASE_URL="file:./dev.db"

```

## `.eslintrc.json`

```json
{
  "extends": ["next/core-web-vitals"]
}

```

## `.gitignore`

```
node_modules
.next
out
.env.local
.env.development.local
.env.production.local
.env.test.local
*.log
prisma/dev.db*

```

## `app/api/dump/[id]/route.ts`

```ts
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

interface Params {
  params: {
    id: string;
  };
}

export async function DELETE(_request: Request, { params }: Params) {
  await prisma.dumpItem.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}

```

## `app/api/dump/route.ts`

```ts
import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { dumpCreateSchema } from "@/lib/validation";
import { parseDay } from "@/lib/date-utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const day = parseDay(searchParams.get("date"));
  const items = await prisma.dumpItem.findMany({
    where: { date: startOfDay(day) },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const data = await request.json();
  const parsed = dumpCreateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const created = await prisma.dumpItem.create({
    data: {
      title: payload.title,
      notes: payload.notes ?? null,
      date: startOfDay(new Date(payload.date)),
    },
  });

  return NextResponse.json(created, { status: 201 });
}

```

## `app/api/notes/[id]/route.ts`

```ts
import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { noteUpdateSchema } from "@/lib/validation";

interface Params {
  params: {
    id: string;
  };
}

export async function PATCH(request: Request, { params }: Params) {
  const data = await request.json();
  const parsed = noteUpdateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const updated = await prisma.note.update({
    where: { id: params.id },
    data: {
      ...payload,
      body: payload.body ?? null,
      taskId: payload.taskId ?? null,
      date: payload.date ? startOfDay(new Date(payload.date)) : undefined,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  await prisma.note.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}

```

## `app/api/notes/route.ts`

```ts
import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { noteCreateSchema } from "@/lib/validation";
import { parseDay } from "@/lib/date-utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const day = parseDay(searchParams.get("date"));
  const notes = await prisma.note.findMany({
    where: { date: startOfDay(day) },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(notes);
}

export async function POST(request: Request) {
  const data = await request.json();
  const parsed = noteCreateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const created = await prisma.note.create({
    data: {
      title: payload.title,
      body: payload.body ?? null,
      date: startOfDay(new Date(payload.date)),
      taskId: payload.taskId ?? null,
    },
  });

  return NextResponse.json(created, { status: 201 });
}

```

## `app/api/tasks/[id]/route.ts`

```ts
import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { taskUpdateSchema } from "@/lib/validation";

interface Params {
  params: {
    id: string;
  };
}

export async function PATCH(request: Request, { params }: Params) {
  const data = await request.json();
  const parsed = taskUpdateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const updated = await prisma.task.update({
    where: { id: params.id },
    data: {
      ...payload,
      description: payload.description ?? null,
      durationMin: payload.durationMin ?? null,
      energy: payload.energy ?? null,
      context: payload.context ?? null,
      start: payload.start ? new Date(payload.start) : null,
      date: payload.date ? startOfDay(new Date(payload.date)) : undefined,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  await prisma.task.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}

```

## `app/api/tasks/route.ts`

```ts
import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { parseDay } from "@/lib/date-utils";
import { taskCreateSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dayParam = searchParams.get("date");
  const day = parseDay(dayParam);
  const dateStart = startOfDay(day);

  const tasks = await prisma.task.findMany({
    where: { date: dateStart },
    orderBy: [{ start: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const data = await request.json();
  const parsed = taskCreateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { title, description, bucket, status, start, durationMin, energy, context, tags = [], date } = parsed.data;

  const created = await prisma.task.create({
    data: {
      title,
      description: description ?? null,
      bucket,
      status,
      start: start ? new Date(start) : null,
      durationMin: durationMin ?? null,
      energy: energy ?? null,
      context: context ?? null,
      tags,
      date: startOfDay(new Date(date)),
    },
  });

  return NextResponse.json(created, { status: 201 });
}

```

## `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;

  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;

  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;

  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;

  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;

  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;

  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;

  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;

  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 221.2 83.2% 53.3%;

  --radius: 0.75rem;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;

  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;

  --popover: 222.2 84% 4.9%;
  --popover-foreground: 210 40% 98%;

  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 47.4% 11.2%;

  --secondary: 217.2 32.6% 17.5%;
  --secondary-foreground: 210 40% 98%;

  --muted: 217.2 32.6% 17.5%;
  --muted-foreground: 215 20.2% 65.1%;

  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;

  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 210 40% 98%;

  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
  --ring: 224.3 76.3% 48%;
}

body {
  @apply bg-background text-foreground antialiased;
  font-family: "Inter var", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.card-grid {
  @apply grid gap-4 md:grid-cols-4;
}

[data-done="true"] {
  @apply opacity-60 line-through;
}

```

## `app/layout.tsx`

```tsx
import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "Today Planner",
  description: "A focused day planner for tasks, notes, and brain dumps.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <TooltipProvider delayDuration={200}>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

```

## `app/page.tsx`

```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/today");
}

```

## `app/today/page.tsx`

```tsx
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { parseDay } from "@/lib/date-utils";
import type { PlannerData } from "@/lib/types";

import TodayClient from "./today-client";

interface TodayPageProps {
  searchParams?: {
    date?: string;
  };
}

export default async function TodayPage({ searchParams }: TodayPageProps) {
  const day = parseDay(searchParams?.date ?? undefined);
  const dateStart = startOfDay(day);

  const [tasks, notes, dump] = await Promise.all([
    prisma.task.findMany({
      where: { date: dateStart },
      orderBy: [{ start: "asc" }, { createdAt: "asc" }],
    }),
    prisma.note.findMany({
      where: { date: dateStart },
      orderBy: { createdAt: "asc" },
    }),
    prisma.dumpItem.findMany({
      where: { date: dateStart },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const remember = notes.find((note) => note.title.toLowerCase() === "remember") ?? null;
  const filteredNotes = notes.filter((note) => note.id !== remember?.id);

  const data: PlannerData = {
    tasks: tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      bucket: task.bucket,
      status: task.status,
      start: task.start ? task.start.toISOString() : null,
      durationMin: task.durationMin,
      energy: task.energy,
      context: task.context,
      tags: task.tags,
      date: task.date.toISOString(),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    })),
    notes: filteredNotes.map((note) => ({
      id: note.id,
      title: note.title,
      body: note.body,
      date: note.date.toISOString(),
      taskId: note.taskId,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    })),
    dump: dump.map((item) => ({
      id: item.id,
      title: item.title,
      notes: item.notes,
      date: item.date.toISOString(),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
    remember: remember
      ? {
          id: remember.id,
          title: remember.title,
          body: remember.body,
          date: remember.date.toISOString(),
          taskId: remember.taskId,
          createdAt: remember.createdAt.toISOString(),
          updatedAt: remember.updatedAt.toISOString(),
        }
      : null,
  };

  return <TodayClient date={dateStart.toISOString()} initialData={data} />;
}

```

## `app/today/today-client.tsx`

```tsx
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { addMinutes, format, parseISO, startOfDay } from "date-fns";
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

import { DumpPanel } from "@/components/planner/dump-panel";
import { DateSwitcher } from "@/components/planner/date-switcher";
import { NotesPanel } from "@/components/planner/notes-panel";
import { RememberCard } from "@/components/planner/remember-card";
import { ScheduledColumn } from "@/components/planner/scheduled-column";
import { SearchFiltersBar } from "@/components/planner/search-filters-bar";
import { TaskColumn } from "@/components/planner/task-column";
import { useToast } from "@/components/ui/use-toast";
import { createDumpItem, createNote, createTask, deleteDumpItem, deleteNote, deleteTask, updateNote, updateTask } from "@/lib/api-client";
import { parseQuickTask } from "@/lib/time-parser";
import type { PlannerData, PlannerDumpItem, PlannerNote, PlannerTask } from "@/lib/types";
import { useTodayStore } from "@/hooks/use-today-store";

import type { PromoteTaskPayload } from "@/components/planner/promote-dialog";

interface TodayClientProps {
  date: string;
  initialData: PlannerData;
}

const COLUMN_IDS = {
  scheduled: "column-scheduled",
  on: "column-on",
  priority: "column-priority",
  should: "column-should",
} as const;

export default function TodayClient({ date, initialData }: TodayClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const initialize = useTodayStore((state) => state.initialize);
  const tasks = useTodayStore((state) => state.tasks);
  const notes = useTodayStore((state) => state.notes);
  const dump = useTodayStore((state) => state.dump);
  const remember = useTodayStore((state) => state.remember);
  const setQuery = useTodayStore((state) => state.setQuery);
  const query = useTodayStore((state) => state.query);
  const filters = useTodayStore((state) => state.filters);
  const setFilters = useTodayStore((state) => state.setFilters);
  const hideDone = useTodayStore((state) => state.hideDone);
  const toggleHideDone = useTodayStore((state) => state.toggleHideDone);
  const upsertTask = useTodayStore((state) => state.upsertTask);
  const updateTaskState = useTodayStore((state) => state.updateTask);
  const removeTask = useTodayStore((state) => state.removeTask);
  const upsertNote = useTodayStore((state) => state.upsertNote);
  const removeNote = useTodayStore((state) => state.removeNote);
  const setRemember = useTodayStore((state) => state.setRemember);
  const upsertDump = useTodayStore((state) => state.upsertDump);
  const removeDump = useTodayStore((state) => state.removeDump);

  React.useEffect(() => {
    initialize(date, initialData);
  }, [date, initialData, initialize]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const scheduledInputRef = React.useRef<HTMLInputElement>(null);
  const priorityInputRef = React.useRef<HTMLInputElement>(null);
  const shouldInputRef = React.useRef<HTMLInputElement>(null);
  const dumpInputRef = React.useRef<HTMLInputElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const [scheduledQuick, setScheduledQuick] = React.useState("");
  const [priorityQuick, setPriorityQuick] = React.useState("");
  const [shouldQuick, setShouldQuick] = React.useState("");

  const dayDate = React.useMemo(() => parseISO(date), [date]);

  const allScheduledTasks = React.useMemo(() => {
    return tasks
      .filter((task) => Boolean(task.start))
      .sort((a, b) => {
        if (!a.start || !b.start) return 0;
        return parseISO(a.start).getTime() - parseISO(b.start).getTime();
      });
  }, [tasks]);

  const filteredTasks = React.useMemo(() => {
    return tasks.filter((task) => {
      if (hideDone && task.status === "DONE") {
        return false;
      }
      if (filters.contexts.length > 0 && task.context && !filters.contexts.includes(task.context)) {
        return false;
      }
      if (filters.energies.length > 0 && task.energy && !filters.energies.includes(task.energy)) {
        return false;
      }
      if (filters.tags.length > 0) {
        const tagsLower = task.tags.map((tag) => tag.toLowerCase());
        const matchesTag = filters.tags.some((tag) => tagsLower.includes(tag.toLowerCase()));
        if (!matchesTag) return false;
      }
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return task.title.toLowerCase().includes(q) || task.tags.some((tag) => tag.toLowerCase().includes(q));
    });
  }, [tasks, filters, hideDone, query]);

  const scheduledTasks = React.useMemo(() => {
    return filteredTasks
      .filter((task) => Boolean(task.start))
      .sort((a, b) => {
        if (!a.start || !b.start) return 0;
        return parseISO(a.start).getTime() - parseISO(b.start).getTime();
      });
  }, [filteredTasks]);

  const unscheduled = React.useMemo(() => filteredTasks.filter((task) => !task.start), [filteredTasks]);

  const onTasks = React.useMemo(() => {
    return unscheduled
      .filter((task) => task.status === "ON")
      .sort((a, b) => Number(a.status === "DONE") - Number(b.status === "DONE"));
  }, [unscheduled]);

  const priorityTasks = React.useMemo(() => {
    return unscheduled
      .filter((task) => task.bucket === "PRIORITY" && task.status !== "ON")
      .sort((a, b) => Number(a.status === "DONE") - Number(b.status === "DONE"));
  }, [unscheduled]);

  const shouldTasks = React.useMemo(() => {
    return unscheduled
      .filter((task) => task.bucket === "SHOULD_COULD" && task.status !== "ON")
      .sort((a, b) => Number(a.status === "DONE") - Number(b.status === "DONE"));
  }, [unscheduled]);

  const columnMap = React.useMemo(() => {
    const map = new Map<string, string>();
    scheduledTasks.forEach((task) => map.set(task.id, COLUMN_IDS.scheduled));
    onTasks.forEach((task) => map.set(task.id, COLUMN_IDS.on));
    priorityTasks.forEach((task) => map.set(task.id, COLUMN_IDS.priority));
    shouldTasks.forEach((task) => map.set(task.id, COLUMN_IDS.should));
    return map;
  }, [scheduledTasks, onTasks, priorityTasks, shouldTasks]);

  const focusShortcut = React.useCallback((key: string) => {
    if (key === "n" || key === "N") {
      priorityInputRef.current?.focus();
    } else if (key === "s" || key === "S") {
      scheduledInputRef.current?.focus();
    } else if (key === "d" || key === "D") {
      dumpInputRef.current?.focus();
    }
  }, []);

  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (["n", "N", "s", "S", "d", "D"].includes(event.key)) {
        event.preventDefault();
        focusShortcut(event.key);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [focusShortcut]);

  const handleDateChange = (newDate: Date) => {
    const normalized = startOfDay(newDate);
    router.push(`/today?date=${format(normalized, "yyyy-MM-dd")}`);
  };

  const upsertTaskOptimistic = React.useCallback(
    async (taskId: string, payload: Partial<PlannerTask>) => {
      const previous = tasks.find((task) => task.id === taskId);
      if (!previous) return;
      updateTaskState(taskId, payload);
      try {
        await updateTask(taskId, payload);
      } catch (error) {
        updateTaskState(taskId, previous);
        toast({
          title: "Could not update task",
          description: error instanceof Error ? error.message : "Unknown error",
          variant: "destructive",
        });
      }
    },
    [tasks, toast, updateTaskState]
  );

  const handleToggleDone = async (task: PlannerTask, done: boolean) => {
    const status = done ? "DONE" : task.status === "ON" ? "ON" : "NOT_STARTED";
    await upsertTaskOptimistic(task.id, { status });
  };

  const handleMoveTo = async (task: PlannerTask, destination: "ON" | "PRIORITY" | "SHOULD_COULD") => {
    if (destination === "ON") {
      await upsertTaskOptimistic(task.id, { status: "ON", start: null });
      return;
    }
    const bucket = destination;
    await upsertTaskOptimistic(task.id, { bucket, status: task.status === "DONE" ? "DONE" : "NOT_STARTED", start: null });
  };

  const handleDeleteTask = async (task: PlannerTask) => {
    removeTask(task.id);
    try {
      await deleteTask(task.id);
      toast({ title: "Task removed" });
    } catch (error) {
      toast({
        title: "Could not delete task",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleStartNow = async (task: PlannerTask) => {
    const now = new Date();
    await upsertTaskOptimistic(task.id, { status: "ON", start: now.toISOString() });
  };

  const computeNextSlot = React.useCallback(() => {
    if (allScheduledTasks.length === 0) {
      return setMinutesToISO(dayDate, 9 * 60);
    }
    const last = allScheduledTasks[allScheduledTasks.length - 1];
    const base = last.start ? parseISO(last.start) : addMinutes(dayDate, 9 * 60);
    return addMinutes(base, last.durationMin ?? 30).toISOString();
  }, [dayDate, scheduledTasks]);

  function setMinutesToISO(date: Date, minutesFromStart: number) {
    const base = startOfDay(date);
    const result = addMinutes(base, minutesFromStart);
    return result.toISOString();
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const activeTask = tasks.find((task) => task.id === activeId);
    if (!activeTask) return;

    const activeColumn = columnMap.get(activeId);
    let destinationColumn = columnMap.get(overId) ?? overId;

    if (!destinationColumn) return;

    if (destinationColumn === COLUMN_IDS.scheduled && activeColumn === COLUMN_IDS.scheduled) {
      const oldIndex = scheduledTasks.findIndex((task) => task.id === activeId);
      const newIndex = overId.startsWith("column-")
        ? scheduledTasks.length - 1
        : scheduledTasks.findIndex((task) => task.id === overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
      const newOrder = arrayMove([...scheduledTasks], oldIndex, newIndex);
      const originalTimes = scheduledTasks.map((task) => task.start ?? null);
      await Promise.all(
        newOrder.map(async (task, index) => {
          const newStart = originalTimes[index];
          if (newStart && task.start !== newStart) {
            await upsertTaskOptimistic(task.id, { start: newStart });
          }
        })
      );
      return;
    }

    if (destinationColumn === COLUMN_IDS.scheduled && activeColumn !== COLUMN_IDS.scheduled) {
      const startISO = computeNextSlot();
      await upsertTaskOptimistic(activeId, { start: startISO });
      return;
    }

    if (destinationColumn === COLUMN_IDS.on) {
      await upsertTaskOptimistic(activeId, { status: "ON", start: null });
      return;
    }

    if (destinationColumn === COLUMN_IDS.priority) {
      await upsertTaskOptimistic(activeId, { bucket: "PRIORITY", status: activeTask.status === "DONE" ? "DONE" : "NOT_STARTED", start: null });
      return;
    }

    if (destinationColumn === COLUMN_IDS.should) {
      await upsertTaskOptimistic(activeId, { bucket: "SHOULD_COULD", status: activeTask.status === "DONE" ? "DONE" : "NOT_STARTED", start: null });
      return;
    }
  };

  const handleScheduledQuickAdd = async () => {
    if (!scheduledQuick.trim()) return;
    const parsed = parseQuickTask(scheduledQuick, dayDate);
    if (!parsed.title) {
      toast({
        title: "Need a title",
        description: "Try adding a short description for the task.",
        variant: "destructive",
      });
      return;
    }
    try {
      const created = await createTask({
        title: parsed.title,
        bucket: parsed.bucket ?? "PRIORITY",
        status: "NOT_STARTED",
        start: parsed.start ? parsed.start.toISOString() : computeNextSlot(),
        durationMin: parsed.durationMin ?? null,
        energy: parsed.energy ?? null,
        context: parsed.context ?? null,
        tags: parsed.tags,
        date,
      });
      upsertTask(created);
      setScheduledQuick("");
      toast({ title: "Scheduled", description: `Added ${created.title}` });
    } catch (error) {
      toast({
        title: "Could not add task",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handlePriorityQuickAdd = async () => {
    if (!priorityQuick.trim()) return;
    const parsed = parseQuickTask(priorityQuick, dayDate);
    try {
      const created = await createTask({
        title: parsed.title || priorityQuick.trim(),
        bucket: "PRIORITY",
        status: "NOT_STARTED",
        start: null,
        durationMin: parsed.durationMin ?? null,
        energy: parsed.energy ?? null,
        context: parsed.context ?? null,
        tags: parsed.tags,
        date,
      });
      upsertTask(created);
      setPriorityQuick("");
      toast({ title: "Task added" });
    } catch (error) {
      toast({
        title: "Could not add task",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleShouldQuickAdd = async () => {
    if (!shouldQuick.trim()) return;
    const parsed = parseQuickTask(shouldQuick, dayDate);
    try {
      const created = await createTask({
        title: parsed.title || shouldQuick.trim(),
        bucket: "SHOULD_COULD",
        status: "NOT_STARTED",
        start: null,
        durationMin: parsed.durationMin ?? null,
        energy: parsed.energy ?? null,
        context: parsed.context ?? null,
        tags: parsed.tags,
        date,
      });
      upsertTask(created);
      setShouldQuick("");
      toast({ title: "Task added" });
    } catch (error) {
      toast({
        title: "Could not add task",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleAddNote = async ({ title, body, taskId }: { title: string; body: string; taskId?: string }) => {
    try {
      const created = await createNote({ title, body, taskId: taskId ?? null, date });
      upsertNote(created);
      toast({ title: "Note added" });
    } catch (error) {
      toast({
        title: "Could not add note",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleDeleteNote = async (id: string) => {
    removeNote(id);
    try {
      await deleteNote(id);
    } catch (error) {
      toast({
        title: "Could not delete note",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleRememberSave = async (value: string) => {
    if (remember) {
      const updated: PlannerNote = { ...remember, body: value };
      setRemember(updated);
      try {
        await updateNote(remember.id, { body: value });
      } catch (error) {
        toast({
          title: "Could not save", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive",
        });
      }
      return;
    }
    try {
      const created = await createNote({ title: "Remember", body: value, date });
      setRemember(created);
      toast({ title: "Remembered" });
    } catch (error) {
      toast({
        title: "Could not save",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleAddDump = async (title: string) => {
    try {
      const created = await createDumpItem({ title, date });
      upsertDump(created);
    } catch (error) {
      toast({
        title: "Could not add item",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleDeleteDump = async (id: string) => {
    removeDump(id);
    try {
      await deleteDumpItem(id);
    } catch (error) {
      toast({
        title: "Could not delete dump item",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handlePromoteDump = async (item: PlannerDumpItem, payload: PromoteTaskPayload) => {
    try {
      const startISO = payload.start
        ? combineTimeWithDate(dayDate, payload.start)
        : null;
      const created = await createTask({
        title: payload.title,
        description: payload.description,
        bucket: payload.bucket as PlannerTask["bucket"],
        status: payload.status as PlannerTask["status"],
        start: startISO,
        durationMin: payload.duration ?? null,
        energy: payload.energy ? (payload.energy as PlannerTask["energy"]) : null,
        context: payload.context ? (payload.context as PlannerTask["context"]) : null,
        tags: payload.tags,
        date,
      });
      upsertTask(created);
      if (payload.removeDump) {
        await deleteDumpItem(item.id);
        removeDump(item.id);
      }
      toast({ title: "Task promoted" });
    } catch (error) {
      toast({
        title: "Could not promote",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  function combineTimeWithDate(base: Date, time: string) {
    const [hours, minutes] = time.split(":").map(Number);
    const combined = new Date(base);
    combined.setHours(hours, minutes, 0, 0);
    return combined.toISOString();
  }

  return (
    <div className="container mx-auto flex flex-col gap-6 py-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <DateSwitcher date={date} onChange={handleDateChange} />
        <SearchFiltersBar
          query={query}
          onQueryChange={setQuery}
          filters={filters}
          onFiltersChange={setFilters}
          hideDone={hideDone}
          onToggleHideDone={toggleHideDone}
          searchRef={searchInputRef}
        />
      </div>
      <RememberCard value={remember?.body ?? ""} onSave={handleRememberSave} />
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid gap-4 md:grid-cols-4">
          <ScheduledColumn
            droppableId={COLUMN_IDS.scheduled}
            tasks={scheduledTasks}
            quickInput={scheduledQuick}
            inputRef={scheduledInputRef}
            onQuickInputChange={setScheduledQuick}
            onQuickAdd={handleScheduledQuickAdd}
            onToggleDone={handleToggleDone}
            onMoveTo={handleMoveTo}
            onDelete={handleDeleteTask}
            onStartNow={handleStartNow}
          />
          <TaskColumn
            droppableId={COLUMN_IDS.on}
            title="On / In Progress"
            tasks={onTasks}
            onToggleDone={handleToggleDone}
            onMoveTo={handleMoveTo}
            onDelete={handleDeleteTask}
            onStartNow={handleStartNow}
          />
          <TaskColumn
            droppableId={COLUMN_IDS.priority}
            title="Priority To-Do"
            tasks={priorityTasks}
            onToggleDone={handleToggleDone}
            onMoveTo={handleMoveTo}
            onDelete={handleDeleteTask}
            onStartNow={handleStartNow}
            quickPlaceholder="Add priority task"
            quickInput={priorityQuick}
            inputRef={priorityInputRef}
            onQuickInputChange={setPriorityQuick}
            onQuickAdd={handlePriorityQuickAdd}
          />
          <TaskColumn
            droppableId={COLUMN_IDS.should}
            title="Should / Could Do"
            tasks={shouldTasks}
            onToggleDone={handleToggleDone}
            onMoveTo={handleMoveTo}
            onDelete={handleDeleteTask}
            onStartNow={handleStartNow}
            quickPlaceholder="Add should / could task"
            quickInput={shouldQuick}
            inputRef={shouldInputRef}
            onQuickInputChange={setShouldQuick}
            onQuickAdd={handleShouldQuickAdd}
          />
        </div>
      </DndContext>
      <div className="grid gap-4 md:grid-cols-2">
        <NotesPanel notes={notes} tasks={tasks} onAdd={handleAddNote} onDelete={handleDeleteNote} />
        <DumpPanel items={dump} inputRef={dumpInputRef} onAdd={handleAddDump} onDelete={handleDeleteDump} onPromote={handlePromoteDump} />
      </div>
    </div>
  );
}

```

## `components/planner/date-switcher.tsx`

```tsx
"use client";

import { addDays, format, parseISO } from "date-fns";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface DateSwitcherProps {
  date: string;
  onChange: (date: Date) => void;
}

export function DateSwitcher({ date, onChange }: DateSwitcherProps) {
  const parsed = React.useMemo(() => parseISO(date), [date]);

  const handleChange = (days: number) => {
    onChange(addDays(parsed, days));
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon" onClick={() => handleChange(-1)} aria-label="Previous day">
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="min-w-[160px] justify-start gap-2">
            <CalendarIcon className="h-4 w-4" />
            <span>{format(parsed, "EEEE, MMM d")}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="p-0">
          <Calendar
            mode="single"
            selected={parsed}
            onSelect={(newDate) => newDate && onChange(newDate)}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      <Button variant="ghost" size="icon" onClick={() => handleChange(1)} aria-label="Next day">
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

```

## `components/planner/dump-panel.tsx`

```tsx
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

```

## `components/planner/notes-panel.tsx`

```tsx
"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { PlannerNote, PlannerTask } from "@/lib/types";

interface NotesPanelProps {
  notes: PlannerNote[];
  tasks: PlannerTask[];
  onAdd: (payload: { title: string; body: string; taskId?: string }) => void;
  onDelete: (id: string) => void;
}

export function NotesPanel({ notes, tasks, onAdd, onDelete }: NotesPanelProps) {
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [taskId, setTaskId] = React.useState<string | undefined>(undefined);

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim(), body, taskId: taskId || undefined });
    setTitle("");
    setBody("");
    setTaskId(undefined);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAdd} className="space-y-3">
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Note title" required />
          <Textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Details" minRows={3} />
          <div className="flex items-center gap-2">
            <Select value={taskId ?? ""} onValueChange={(value) => setTaskId(value || undefined)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Link to task (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No task link</SelectItem>
                {tasks.map((task) => (
                  <SelectItem key={task.id} value={task.id}>
                    {task.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" size="sm">
              Add note
            </Button>
          </div>
        </form>
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="rounded-2xl border border-border/60 bg-card/80 p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{note.title}</p>
                  {note.taskId && <Badge className="mt-1" variant="secondary">Linked to task</Badge>}
                </div>
                <Button variant="ghost" size="icon" onClick={() => onDelete(note.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {note.body && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{note.body}</p>}
            </div>
          ))}
          {notes.length === 0 && <p className="text-sm text-muted-foreground">No notes for today.</p>}
        </div>
      </CardContent>
    </Card>
  );
}

```

## `components/planner/promote-dialog.tsx`

```tsx
"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { BUCKETS, CONTEXTS, ENERGIES, STATUSES, type PlannerDumpItem } from "@/lib/types";

interface PromoteDialogProps {
  item: PlannerDumpItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: PromoteTaskPayload) => void;
}

export interface PromoteTaskPayload {
  title: string;
  description?: string;
  bucket: string;
  status: string;
  start?: string;
  duration?: number;
  energy?: string;
  context?: string;
  tags: string[];
  removeDump: boolean;
}

export function PromoteDialog({ item, open, onOpenChange, onSubmit }: PromoteDialogProps) {
  const [title, setTitle] = React.useState(item?.title ?? "");
  const [description, setDescription] = React.useState("");
  const [bucket, setBucket] = React.useState<string>("PRIORITY");
  const [status, setStatus] = React.useState<string>("NOT_STARTED");
  const [start, setStart] = React.useState<string>("");
  const [duration, setDuration] = React.useState<string>("");
  const [energy, setEnergy] = React.useState<string>("");
  const [context, setContext] = React.useState<string>("");
  const [tags, setTags] = React.useState<string>("");
  const [removeDump, setRemoveDump] = React.useState(true);

  React.useEffect(() => {
    if (item) {
      setTitle(item.title);
      setDescription(item.notes ?? "");
    }
  }, [item]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      bucket,
      status,
      start: start || undefined,
      duration: duration ? Number(duration) : undefined,
      energy: energy || undefined,
      context: context || undefined,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      removeDump,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Promote to Task</DialogTitle>
            <DialogDescription>Turn this brain dump into something actionable.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                minRows={3}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Bucket</Label>
                <Select value={bucket} onValueChange={setBucket}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUCKETS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="start">Start time</Label>
                <Input id="start" type="time" value={start} onChange={(event) => setStart(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" type="number" min={0} value={duration} onChange={(event) => setDuration(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Energy</Label>
                <Select value={energy} onValueChange={setEnergy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Any</SelectItem>
                    {ENERGIES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Context</Label>
                <Select value={context} onValueChange={setContext}>
                  <SelectTrigger>
                    <SelectValue placeholder="Anywhere" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Anywhere</SelectItem>
                    {CONTEXTS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="Comma separated (e.g. BIOL112,research)"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={removeDump} onCheckedChange={(checked) => setRemoveDump(Boolean(checked))} />
              Remove dump item after creating task
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

```

## `components/planner/remember-card.tsx`

```tsx
"use client";

import * as React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface RememberCardProps {
  value: string;
  onSave: (value: string) => Promise<void> | void;
}

export function RememberCard({ value, onSave }: RememberCardProps) {
  const [draft, setDraft] = React.useState(value);
  const [saving, setSaving] = React.useState(false);
  const remaining = 280 - draft.length;

  React.useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleBlur = async () => {
    if (draft === value) return;
    setSaving(true);
    try {
      await onSave(draft.slice(0, 280));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Remember</CardTitle>
        <span className="text-xs text-muted-foreground">{remaining} chars left</span>
      </CardHeader>
      <CardContent>
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 280))}
          onBlur={handleBlur}
          placeholder="What do you want to remember today?"
          className={cn("min-h-[120px] text-base", saving && "opacity-80")}
        />
        {saving && <span className="mt-2 block text-xs text-muted-foreground">Saving…</span>}
      </CardContent>
    </Card>
  );
}

```

## `components/planner/scheduled-column.tsx`

```tsx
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

```

## `components/planner/search-filters-bar.tsx`

```tsx
"use client";

import * as React from "react";
import { Filter, Slash } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CONTEXTS, ENERGIES } from "@/lib/types";

interface SearchFiltersBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  filters: {
    contexts: string[];
    energies: string[];
    tags: string[];
  };
  onFiltersChange: (filters: Partial<{ contexts: string[]; energies: string[]; tags: string[] }>) => void;
  hideDone: boolean;
  onToggleHideDone: () => void;
  searchRef?: React.RefObject<HTMLInputElement>;
}

export function SearchFiltersBar({
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  hideDone,
  onToggleHideDone,
  searchRef,
}: SearchFiltersBarProps) {
  const [tagInput, setTagInput] = React.useState("");

  const handleTagAdd = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    const tags = Array.from(new Set([...filters.tags, trimmed]));
    onFiltersChange({ tags });
    setTagInput("");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex-1 min-w-[200px]">
        <Slash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={searchRef}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tasks or tags (/ to focus)"
          className="pl-9"
        />
      </div>
      <Select
        value={filters.contexts[0] ?? ""}
        onValueChange={(value) => onFiltersChange({ contexts: value ? [value] : [] })}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Any context" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">Any context</SelectItem>
          {CONTEXTS.map((context) => (
            <SelectItem key={context} value={context}>
              @{context}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.energies[0] ?? ""}
        onValueChange={(value) => onFiltersChange({ energies: value ? [value] : [] })}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Any energy" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">Any energy</SelectItem>
          {ENERGIES.map((energy) => (
            <SelectItem key={energy} value={energy}>
              {energy}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2">
        <Input
          value={tagInput}
          onChange={(event) => setTagInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleTagAdd();
            }
          }}
          placeholder="#tag"
          className="w-[120px]"
        />
        <Button variant="secondary" onClick={handleTagAdd} size="sm">
          Add
        </Button>
      </div>
      <Button variant={hideDone ? "secondary" : "ghost"} size="sm" onClick={onToggleHideDone}>
        <Filter className="mr-2 h-4 w-4" /> {hideDone ? "Showing active" : "Showing all"}
      </Button>
      {filters.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {filters.tags.map((tag) => (
            <Badge key={tag} className="cursor-pointer" onClick={() => onFiltersChange({ tags: filters.tags.filter((t) => t !== tag) })}>
              #{tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

```

## `components/planner/sortable-task-card.tsx`

```tsx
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

```

## `components/planner/task-card.tsx`

```tsx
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

```

## `components/planner/task-column.tsx`

```tsx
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

```

## `components/providers/theme-provider.tsx`

```tsx
"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes/dist/types";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemeProvider attribute="class" defaultTheme="system" enableSystem {...props}>
      {children}
    </NextThemeProvider>
  );
}

```

## `components/ui/badge.tsx`

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary/10 text-primary",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "text-foreground border-border/80",
        success: "bg-emerald-500/10 text-emerald-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

```

## `components/ui/button.tsx`

```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-background",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        outline: "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        subtle: "bg-muted text-muted-foreground hover:bg-muted/80",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-5",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

```

## `components/ui/calendar.tsx`

```tsx
"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium",
        nav: "space-x-1 flex items-center",
        button_previous: "absolute left-1",
        button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "relative h-9 w-9 text-center text-sm focus-within:relative focus-within:z-20",
        day: cn(
          "h-9 w-9 p-0 font-normal",
          "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
        ),
        day_selected: "bg-primary text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside: "text-muted-foreground/50",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle: "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };

```

## `components/ui/card.tsx`

```tsx
import * as React from "react";

import { cn } from "@/lib/utils";

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl border border-border/50 bg-card shadow-sm transition-colors",
        "p-4 md:p-5",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5", className)} {...props} />
  )
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("text-xl font-semibold tracking-tight", className)} {...props} />
  )
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
  )
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("mt-3 space-y-3", className)} {...props} />
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center pt-0", className)} {...props} />
  )
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };

```

## `components/ui/checkbox.tsx`

```tsx
"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-sm border border-primary/50 ring-offset-background",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      "data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("flex items-center justify-center text-current")}
    >
      <Check className="h-3.5 w-3.5" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };

```

## `components/ui/dialog.tsx`

```tsx
"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = ({ className, children, ...props }: DialogPrimitive.DialogPortalProps) => (
  <DialogPrimitive.Portal className={cn(className)} {...props}>
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {children}
    </div>
  </DialogPrimitive.Portal>
);
DialogPortal.displayName = DialogPrimitive.Portal.displayName;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm",
      "data-[state=open]:animate-in data-[state=open]:fade-in-0",
      "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed z-50 grid w-full gap-4 rounded-2xl border bg-background p-6 shadow-lg sm:max-w-lg",
        "data-[state=open]:animate-in data-[state=open]:fade-in-90 data-[state=open]:zoom-in-90",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-90 data-[state=closed]:zoom-out-95",
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col space-y-2 text-center sm:text-left", className)} {...props} />
);
DialogHeader.displayName = "DialogHeader";

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)} {...props} />
);
DialogFooter.displayName = "DialogFooter";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props} />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export { Dialog, DialogPortal, DialogOverlay, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };

```

## `components/ui/dropdown-menu.tsx`

```tsx
"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const DropdownMenu = DropdownMenuPrimitive.Root;

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownMenuPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 min-w-[10rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
      className
    )}
    {...props}
  />
));
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
      "focus:bg-accent focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none",
      "focus:bg-accent focus:text-accent-foreground",
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-muted", className)} {...props} />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label ref={ref} className={cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className)} {...props} />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
};

```

## `components/ui/input.tsx`

```tsx
import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
        "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };

```

## `components/ui/label.tsx`

```tsx
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";

import { cn } from "@/lib/utils";

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };

```

## `components/ui/popover.tsx`

```tsx
"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/lib/utils";

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverPrimitive.Content
    ref={ref}
    align={align}
    sideOffset={sideOffset}
    className={cn(
      "z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none",
      className
    )}
    {...props}
  />
));
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent };

```

## `components/ui/scroll-area.tsx`

```tsx
"use client";

import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";

import { cn } from "@/lib/utils";

const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>
>(({ className, children, ...props }, ref) => (
  <ScrollAreaPrimitive.Root ref={ref} className={cn("relative overflow-hidden", className)} {...props}>
    <ScrollAreaPrimitive.Viewport className="h-full w-full rounded-2xl">
      {children}
    </ScrollAreaPrimitive.Viewport>
    <ScrollBar />
    <ScrollAreaPrimitive.Corner />
  </ScrollAreaPrimitive.Root>
));
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;

const ScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <ScrollAreaPrimitive.ScrollAreaScrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" ? "h-full w-2.5 border-l border-l-transparent" : "h-2.5 border-t border-t-transparent",
      className
    )}
    {...props}
  >
    <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
  </ScrollAreaPrimitive.ScrollAreaScrollbar>
));
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName;

export { ScrollArea, ScrollBar };

```

## `components/ui/select.tsx`

```tsx
"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

const Select = SelectPrimitive.Root;

const SelectGroup = SelectPrimitive.Group;

const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm",
      "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 opacity-50" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
  <SelectPrimitive.Content
    ref={ref}
    className={cn(
      "relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md",
      "animate-in fade-in-80", className
    )}
    position={position}
    {...props}
  >
    <SelectPrimitive.Viewport className="p-1">
      {children}
    </SelectPrimitive.Viewport>
  </SelectPrimitive.Content>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label ref={ref} className={cn("px-2 py-1.5 text-sm font-semibold", className)} {...props} />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
      "focus:bg-accent focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-muted", className)} {...props} />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
};

```

## `components/ui/separator.tsx`

```tsx
import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";

import { cn } from "@/lib/utils";

const Separator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => (
  <SeparatorPrimitive.Root
    ref={ref}
    decorative={decorative}
    orientation={orientation}
    className={cn(
      "shrink-0 bg-border",
      orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
      className
    )}
    {...props}
  />
));
Separator.displayName = SeparatorPrimitive.Root.displayName;

export { Separator };

```

## `components/ui/tabs.tsx`

```tsx
"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground",
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex min-w-[120px] items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      "data-[state=active]:bg-background data-[state=active]:text-foreground",
      "data-[state=inactive]:opacity-60",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };

```

## `components/ui/textarea.tsx`

```tsx
import * as React from "react";
import TextareaAutosize from "react-textarea-autosize";

import { cn } from "@/lib/utils";

export interface TextareaProps extends React.ComponentPropsWithoutRef<typeof TextareaAutosize> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <TextareaAutosize
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm",
        "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };

```

## `components/ui/toast.tsx`

```tsx
"use client";

import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      "fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:bottom-auto sm:left-auto sm:right-0 sm:top-0 sm:flex-col",
      className
    )}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-2xl border bg-background p-4 pr-6 shadow-lg transition-all",
  {
    variants: {
      variant: {
        default: "border-border/60",
        destructive: "border-destructive/80 bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & VariantProps<typeof toastVariants>
>(({ className, variant, ...props }, ref) => {
  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(
        toastVariants({ variant }),
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-80 data-[state=open]:slide-in-from-top-full",
        className
      )}
      {...props}
    />
  );
});
Toast.displayName = ToastPrimitives.Root.displayName;

const ToastAction = ToastPrimitives.Action;

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      "absolute right-3 top-3 rounded-md p-1 text-foreground/70 transition hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
      className
    )}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title ref={ref} className={cn("text-sm font-semibold", className)} {...props} />
));
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

export { ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription, ToastClose, ToastAction };

```

## `components/ui/toaster.tsx`

```tsx
"use client";

import * as React from "react";

import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <ToastProvider swipeDirection="right">
      {toasts.map((toast) => (
        <Toast key={toast.id} variant={toast.variant} onOpenChange={(open) => !open && dismiss(toast.id)}>
          <div className="grid gap-1">
            {toast.title && <ToastTitle>{toast.title}</ToastTitle>}
            {toast.description && <ToastDescription>{toast.description}</ToastDescription>}
          </div>
          {toast.action}
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}

```

## `components/ui/tooltip.tsx`

```tsx
"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cn } from "@/lib/utils";

const TooltipProvider = TooltipPrimitive.Provider;

const Tooltip = TooltipPrimitive.Root;

const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md",
      "data-[state=delayed-open]:animate-in data-[state=closed]:animate-out",
      "data-[state=delayed-open]:fade-in-0 data-[state=closed]:fade-out-0",
      "data-[state=delayed-open]:zoom-in-95 data-[state=closed]:zoom-out-95",
      className
    )}
    {...props}
  />
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };

```

## `components/ui/use-toast.ts`

```ts
"use client";

// Based on shadcn/ui toast implementation
import * as React from "react";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 1000;

type ToasterToast = {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  duration?: number;
  onDismiss?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  variant?: "default" | "destructive";
};

const listeners = new Set<(toast: ToasterToast[]) => void>();
let toasts: ToasterToast[] = [];

function dispatch(action: { type: "ADD"; toast: ToasterToast } | { type: "DISMISS"; toastId?: string } | { type: "REMOVE"; toastId?: string }) {
  switch (action.type) {
    case "ADD":
      toasts = [action.toast, ...toasts].slice(0, TOAST_LIMIT);
      break;
    case "DISMISS":
      toasts = toasts.map((toast) =>
        toast.id === action.toastId || action.toastId === undefined ? { ...toast, duration: 0 } : toast
      );
      break;
    case "REMOVE":
      toasts = toasts.filter((toast) => toast.id !== action.toastId);
      break;
  }
  listeners.forEach((listener) => {
    listener(toasts);
  });
}

export function useToast() {
  const [state, setState] = React.useState<ToasterToast[]>([]);

  React.useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  const toast = React.useCallback((toast: Omit<ToasterToast, "id">) => {
    const id = crypto.randomUUID();
    const toastWithId: ToasterToast = { ...toast, id };
    dispatch({ type: "ADD", toast: toastWithId });
    if (toastWithId.duration !== Infinity) {
      setTimeout(() => dispatch({ type: "REMOVE", toastId: id }), toastWithId.duration ?? 5000);
    }
    return id;
  }, []);

  const dismiss = React.useCallback((toastId?: string) => dispatch({ type: "DISMISS", toastId }), []);

  return { toast, dismiss, toasts: state };
}

export type { ToasterToast };

```

## `hooks/use-today-store.ts`

```ts
import { create } from "zustand";
import type { PlannerData, PlannerDumpItem, PlannerNote, PlannerTask } from "@/lib/types";

interface FilterState {
  contexts: string[];
  energies: string[];
  tags: string[];
}

interface PlannerStore extends PlannerData {
  date: string;
  query: string;
  filters: FilterState;
  hideDone: boolean;
  initialize: (date: string, data: PlannerData) => void;
  setQuery: (value: string) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  toggleHideDone: () => void;
  upsertTask: (task: PlannerTask) => void;
  updateTask: (id: string, partial: Partial<PlannerTask>) => void;
  removeTask: (id: string) => void;
  upsertNote: (note: PlannerNote) => void;
  removeNote: (id: string) => void;
  setRemember: (note: PlannerNote | null) => void;
  upsertDump: (item: PlannerDumpItem) => void;
  removeDump: (id: string) => void;
}

export const useTodayStore = create<PlannerStore>((set) => ({
  date: "",
  tasks: [],
  notes: [],
  dump: [],
  remember: null,
  query: "",
  filters: { contexts: [], energies: [], tags: [] },
  hideDone: false,
  initialize: (date, data) =>
    set({
      date,
      tasks: data.tasks,
      notes: data.notes,
      dump: data.dump,
      remember: data.remember,
    }),
  setQuery: (value) => set({ query: value }),
  setFilters: (filters) =>
    set((state) => ({
      filters: {
        contexts: filters.contexts ?? state.filters.contexts,
        energies: filters.energies ?? state.filters.energies,
        tags: filters.tags ?? state.filters.tags,
      },
    })),
  toggleHideDone: () => set((state) => ({ hideDone: !state.hideDone })),
  upsertTask: (task) =>
    set((state) => ({
      tasks: state.tasks.some((t) => t.id === task.id)
        ? state.tasks.map((t) => (t.id === task.id ? task : t))
        : [...state.tasks, task],
    })),
  updateTask: (id, partial) =>
    set((state) => ({
      tasks: state.tasks.map((task) => (task.id === id ? { ...task, ...partial } : task)),
    })),
  removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
  upsertNote: (note) =>
    set((state) => ({
      notes: state.notes.some((n) => n.id === note.id)
        ? state.notes.map((n) => (n.id === note.id ? note : n))
        : [...state.notes, note],
    })),
  removeNote: (id) => set((state) => ({ notes: state.notes.filter((note) => note.id !== id) })),
  setRemember: (note) => set({ remember: note }),
  upsertDump: (item) =>
    set((state) => ({
      dump: state.dump.some((d) => d.id === item.id)
        ? state.dump.map((d) => (d.id === item.id ? item : d))
        : [...state.dump, item],
    })),
  removeDump: (id) => set((state) => ({ dump: state.dump.filter((item) => item.id !== id) })),
}));

```

## `lib/api-client.ts`

```ts
import type { PlannerDumpItem, PlannerNote, PlannerTask } from "./types";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || response.statusText);
  }
  return response.json() as Promise<T>;
}

export async function createTask(payload: Partial<PlannerTask> & { title: string; date: string }) {
  const response = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<PlannerTask>(response);
}

export async function updateTask(id: string, payload: Partial<PlannerTask>) {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<PlannerTask>(response);
}

export async function deleteTask(id: string) {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "DELETE",
  });
  return handleResponse<{ success: boolean }>(response);
}

export async function createNote(payload: Partial<PlannerNote> & { title: string; date: string }) {
  const response = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<PlannerNote>(response);
}

export async function updateNote(id: string, payload: Partial<PlannerNote>) {
  const response = await fetch(`/api/notes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<PlannerNote>(response);
}

export async function deleteNote(id: string) {
  const response = await fetch(`/api/notes/${id}`, {
    method: "DELETE",
  });
  return handleResponse<{ success: boolean }>(response);
}

export async function createDumpItem(payload: Partial<PlannerDumpItem> & { title: string; date: string }) {
  const response = await fetch("/api/dump", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<PlannerDumpItem>(response);
}

export async function deleteDumpItem(id: string) {
  const response = await fetch(`/api/dump/${id}`, {
    method: "DELETE",
  });
  return handleResponse<{ success: boolean }>(response);
}

```

## `lib/date-utils.ts`

```ts
import { format, parseISO, startOfDay, addMinutes, setHours, setMinutes } from "date-fns";

export const DAY_FORMAT = "yyyy-MM-dd";

export function dayKey(date: Date) {
  return format(startOfDay(date), DAY_FORMAT);
}

export function parseDay(value?: string | null) {
  if (!value) return startOfDay(new Date());
  try {
    return startOfDay(parseISO(value));
  } catch (error) {
    return startOfDay(new Date());
  }
}

export function formatTime(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "HH:mm");
}

export function toDateWithTime(base: Date, time: string) {
  const [hours = "0", minutes = "0"] = time.split(":");
  return setMinutes(setHours(base, Number(hours)), Number(minutes));
}

export function addDuration(start: Date, durationMin?: number | null) {
  if (!durationMin) return null;
  return addMinutes(start, durationMin);
}

```

## `lib/prisma.ts`

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

```

## `lib/time-parser.ts`

```ts
import { set } from "date-fns";
import type { BucketValue, ContextValue, EnergyValue } from "./types";

export interface QuickTaskParseResult {
  title: string;
  start: Date | null;
  durationMin: number | null;
  bucket?: BucketValue;
  context?: ContextValue | null;
  energy?: EnergyValue | null;
  tags: string[];
}

const CONTEXT_TOKEN_MAP: Record<string, ContextValue> = {
  ANYWHERE: "ANYWHERE",
  HOME: "HOME",
  UNI: "UNI",
  ERRANDS: "ERRANDS",
  COMPUTER: "COMPUTER",
  PHONE: "PHONE",
};

const ENERGY_TOKEN_MAP: Record<string, EnergyValue> = {
  L: "LOW",
  LOW: "LOW",
  M: "MEDIUM",
  MEDIUM: "MEDIUM",
  H: "HIGH",
  HIGH: "HIGH",
};

function normalizeBucket(flag: string): BucketValue | undefined {
  const normalized = flag.toUpperCase();
  if (normalized === "P" || normalized === "PRIORITY") return "PRIORITY";
  if (normalized === "SC" || normalized === "SHOULD" || normalized === "SHOULD_COULD") return "SHOULD_COULD";
  return undefined;
}

export function parseQuickTask(input: string, day: Date): QuickTaskParseResult {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return {
      title: "",
      start: null,
      durationMin: null,
      tags: [],
    };
  }

  let index = 0;
  let start: Date | null | undefined;
  let durationMin: number | null | undefined;
  let bucket: BucketValue | undefined;
  let context: ContextValue | null | undefined;
  let energy: EnergyValue | null | undefined;
  const tags: string[] = [];
  const titleParts: string[] = [];

  const timeToken = tokens[index];
  const timeMatch = timeToken?.match(/^(\d{1,2})(:(\d{2}))?(am|pm)?$/i);
  if (timeMatch) {
    index++;
    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[3] ?? "0");
    let meridiem: "am" | "pm" | null = null;
    const suffix = timeMatch[4]?.toLowerCase();
    if (suffix === "am" || suffix === "pm") {
      meridiem = suffix;
    }
    const nextToken = tokens[index]?.toLowerCase();
    if (!meridiem && nextToken && (nextToken === "a" || nextToken === "am" || nextToken === "p" || nextToken === "pm")) {
      meridiem = nextToken.startsWith("p") ? "pm" : "am";
      index++;
    }
    if (meridiem === "pm" && hours < 12) {
      hours += 12;
    }
    if (meridiem === "am" && hours === 12) {
      hours = 0;
    }
    start = set(day, { hours, minutes, seconds: 0, milliseconds: 0 });
  }

  for (; index < tokens.length; index++) {
    const token = tokens[index];
    if (!token) continue;
    const lower = token.toLowerCase();
    if (lower.startsWith("#") && token.length > 1) {
      tags.push(token.slice(1));
      continue;
    }
    if (lower.startsWith("@") && token.length > 1) {
      const ctxKey = token.slice(1).toUpperCase();
      if (ctxKey in CONTEXT_TOKEN_MAP) {
        context = CONTEXT_TOKEN_MAP[ctxKey];
        continue;
      }
    }
    if (lower.startsWith("!")) {
      const flag = token.slice(1);
      const normalized = normalizeBucket(flag);
      if (normalized) {
        bucket = normalized;
        continue;
      }
      if (flag.toUpperCase() === "ON") {
        bucket = bucket ?? "PRIORITY";
        continue;
      }
    }
    const durationMatch = lower.match(/^(\d+)(m|min|mins)$/);
    if (durationMatch) {
      durationMin = Number(durationMatch[1]);
      continue;
    }
    if (lower.startsWith("^")) {
      const energyKey = token.slice(1).toUpperCase();
      if (energyKey in ENERGY_TOKEN_MAP) {
        energy = ENERGY_TOKEN_MAP[energyKey];
        continue;
      }
    }
    titleParts.push(token);
  }

  return {
    title: titleParts.join(" ").trim(),
    start: start ?? null,
    durationMin: durationMin ?? null,
    bucket,
    context: context ?? null,
    energy: energy ?? null,
    tags,
  };
}

```

## `lib/types.ts`

```ts
export const BUCKETS = ["PRIORITY", "SHOULD_COULD"] as const;
export type BucketValue = (typeof BUCKETS)[number];

export const STATUSES = ["NOT_STARTED", "ON", "DONE"] as const;
export type StatusValue = (typeof STATUSES)[number];

export const ENERGIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type EnergyValue = (typeof ENERGIES)[number];

export const CONTEXTS = [
  "HOME",
  "UNI",
  "ERRANDS",
  "COMPUTER",
  "PHONE",
  "ANYWHERE",
] as const;
export type ContextValue = (typeof CONTEXTS)[number];

export interface PlannerTask {
  id: string;
  title: string;
  description: string | null;
  bucket: BucketValue;
  status: StatusValue;
  start: string | null;
  durationMin: number | null;
  energy: EnergyValue | null;
  context: ContextValue | null;
  tags: string[];
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlannerNote {
  id: string;
  title: string;
  body: string | null;
  date: string;
  taskId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlannerDumpItem {
  id: string;
  title: string;
  notes: string | null;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlannerData {
  tasks: PlannerTask[];
  notes: PlannerNote[];
  dump: PlannerDumpItem[];
  remember: PlannerNote | null;
}

```

## `lib/utils.ts`

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

```

## `lib/validation.ts`

```ts
import { z } from "zod";

export const bucketEnum = z.enum(["PRIORITY", "SHOULD_COULD"]);
export const statusEnum = z.enum(["NOT_STARTED", "ON", "DONE"]);
export const energyEnum = z.enum(["LOW", "MEDIUM", "HIGH"]);
export const contextEnum = z.enum(["HOME", "UNI", "ERRANDS", "COMPUTER", "PHONE", "ANYWHERE"]);

export const taskCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  bucket: bucketEnum.optional(),
  status: statusEnum.optional(),
  start: z.string().datetime().optional().nullable(),
  durationMin: z.number().int().positive().optional().nullable(),
  energy: energyEnum.optional().nullable(),
  context: contextEnum.optional().nullable(),
  tags: z.array(z.string()).optional(),
  date: z.string().datetime(),
});

export const taskUpdateSchema = taskCreateSchema.partial().extend({
  title: z.string().min(1).optional(),
  date: z.string().datetime().optional(),
});

export const noteCreateSchema = z.object({
  title: z.string().min(1),
  body: z.string().optional().nullable(),
  date: z.string().datetime(),
  taskId: z.string().optional().nullable(),
});

export const noteUpdateSchema = noteCreateSchema.partial().extend({
  title: z.string().min(1).optional(),
  date: z.string().datetime().optional(),
});

export const dumpCreateSchema = z.object({
  title: z.string().min(1),
  notes: z.string().optional().nullable(),
  date: z.string().datetime(),
});

```

## `next-env.d.ts`

```
/// <reference types="next" />
/// <reference types="next/types/global" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/basic-features/typescript for more information.

```

## `next.config.mjs`

```
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;

```

## `package.json`

```json
{
  "name": "planner",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate deploy",
    "prisma:push": "prisma db push",
    "prisma:seed": "ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/seed.ts",
    "test": "vitest run",
    "test:watch": "vitest",
    "postinstall": "prisma generate"
  },
  "dependencies": {
    "@dnd-kit/core": "6.1.0",
    "@dnd-kit/modifiers": "6.0.1",
    "@dnd-kit/sortable": "7.0.2",
    "@prisma/client": "5.16.1",
    "@radix-ui/react-alert-dialog": "1.0.5",
    "@radix-ui/react-avatar": "1.0.4",
    "@radix-ui/react-checkbox": "1.0.4",
    "@radix-ui/react-dialog": "1.0.5",
    "@radix-ui/react-dropdown-menu": "2.0.6",
    "@radix-ui/react-hover-card": "1.0.5",
    "@radix-ui/react-label": "2.0.2",
    "@radix-ui/react-popover": "1.0.7",
    "@radix-ui/react-scroll-area": "1.0.5",
    "@radix-ui/react-select": "2.0.0",
    "@radix-ui/react-separator": "1.0.3",
    "@radix-ui/react-slot": "1.0.3",
    "@radix-ui/react-tabs": "1.0.4",
    "@radix-ui/react-toast": "1.1.5",
    "@radix-ui/react-tooltip": "1.0.7",
    "autoprefixer": "10.4.18",
    "class-variance-authority": "0.7.0",
    "clsx": "2.1.0",
    "date-fns": "3.6.0",
    "framer-motion": "11.1.7",
    "lucide-react": "0.370.0",
    "next": "14.2.3",
    "react": "18.3.1",
    "react-day-picker": "8.10.1",
    "react-dom": "18.3.1",
    "react-textarea-autosize": "8.5.3",
    "tailwind-merge": "2.3.0",
    "tailwindcss-animate": "1.0.7",
    "zustand": "4.5.2",
    "zod": "3.23.8",
    "next-themes": "0.3.15",
    "@dnd-kit/utilities": "3.2.1"
  },
  "devDependencies": {
    "@testing-library/react": "14.2.1",
    "@types/node": "20.12.7",
    "@types/react": "18.2.74",
    "@types/react-dom": "18.2.24",
    "@types/react-textarea-autosize": "8.0.2",
    "eslint": "8.57.0",
    "eslint-config-next": "14.2.3",
    "postcss": "8.4.38",
    "prisma": "5.16.1",
    "tailwindcss": "3.4.3",
    "ts-node": "10.9.2",
    "typescript": "5.4.5",
    "vitest": "1.5.1"
  }
}
```

## `postcss.config.js`

```
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

```

## `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

enum Bucket {
  PRIORITY
  SHOULD_COULD
}

enum Status {
  NOT_STARTED
  ON
  DONE
}

enum Energy {
  LOW
  MEDIUM
  HIGH
}

enum Context {
  HOME
  UNI
  ERRANDS
  COMPUTER
  PHONE
  ANYWHERE
}

model Task {
  id          String    @id @default(cuid())
  title       String
  description String?
  bucket      Bucket    @default(PRIORITY)
  status      Status    @default(NOT_STARTED)
  start       DateTime?
  durationMin Int?
  energy      Energy?
  context     Context?
  tags        String[]  @default([])
  date        DateTime
  notes       Note[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Note {
  id        String   @id @default(cuid())
  title     String
  body      String?
  date      DateTime
  taskId    String?
  task      Task?    @relation(fields: [taskId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model DumpItem {
  id        String   @id @default(cuid())
  title     String
  notes     String?
  date      DateTime
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

```

## `prisma/seed.ts`

```ts
import { PrismaClient, Bucket, Status } from "@prisma/client";
import { setHours, setMinutes, startOfDay } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const today = startOfDay(new Date());

  await prisma.dumpItem.deleteMany();
  await prisma.note.deleteMany();
  await prisma.task.deleteMany();

  const scheduled1 = await prisma.task.create({
    data: {
      title: "Biomechanics tutorial",
      bucket: Bucket.PRIORITY,
      status: Status.NOT_STARTED,
      start: setMinutes(setHours(today, 10), 0),
      durationMin: 60,
      tags: ["UNI"],
      context: "UNI",
      date: today,
    },
  });

  const scheduled2 = await prisma.task.create({
    data: {
      title: "Ballet practice",
      bucket: Bucket.PRIORITY,
      status: Status.NOT_STARTED,
      start: setMinutes(setHours(today, 13), 0),
      durationMin: 90,
      tags: ["DANCE"],
      context: "ANYWHERE",
      date: today,
    },
  });

  await prisma.task.create({
    data: {
      title: "Call project partner",
      bucket: Bucket.PRIORITY,
      status: Status.ON,
      tags: ["CAPSTONE"],
      context: "PHONE",
      date: today,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Outline research summary",
        bucket: Bucket.PRIORITY,
        status: Status.NOT_STARTED,
        tags: ["BIOL112"],
        context: "COMPUTER",
        date: today,
      },
      {
        title: "Prep for chemistry lab",
        bucket: Bucket.PRIORITY,
        status: Status.NOT_STARTED,
        tags: ["CHEM"],
        context: "UNI",
        date: today,
      },
      {
        title: "Review lecture notes",
        bucket: Bucket.PRIORITY,
        status: Status.NOT_STARTED,
        tags: ["STUDY"],
        context: "ANYWHERE",
        date: today,
      },
      {
        title: "Water plants",
        bucket: Bucket.SHOULD_COULD,
        status: Status.NOT_STARTED,
        context: "HOME",
        date: today,
      },
      {
        title: "Read fiction for fun",
        bucket: Bucket.SHOULD_COULD,
        status: Status.NOT_STARTED,
        date: today,
      },
      {
        title: "Organize desk",
        bucket: Bucket.SHOULD_COULD,
        status: Status.NOT_STARTED,
        context: "HOME",
        date: today,
      },
    ],
  });

  await prisma.note.createMany({
    data: [
      {
        title: "Remember",
        body: "Focus on deep work before noon.",
        date: today,
      },
      {
        title: "Lab ideas",
        body: "Summarize key results before Friday.",
        date: today,
      },
    ],
  });

  await prisma.dumpItem.createMany({
    data: [
      { title: "Email Dr. Smith about meeting", date: today },
      { title: "Look up new choreography inspiration", date: today },
    ],
  });

  console.log(`Seeded tasks: ${scheduled1.title}, ${scheduled2.title}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

```

## `tailwind.config.ts`

```
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;

```

## `tests/time-parser.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { parseQuickTask } from "@/lib/time-parser";

const baseDate = new Date("2024-05-20T00:00:00.000Z");

describe("parseQuickTask", () => {
  it("parses full instruction string", () => {
    const parsed = parseQuickTask("2:30 p review lecture 45m #BIOL112 @UNI !P", baseDate);
    expect(parsed.title).toBe("review lecture");
    expect(parsed.durationMin).toBe(45);
    expect(parsed.tags).toContain("BIOL112");
    expect(parsed.context).toBe("UNI");
    expect(parsed.bucket).toBe("PRIORITY");
    expect(parsed.start?.getHours()).toBe(14);
    expect(parsed.start?.getMinutes()).toBe(30);
  });

  it("handles 24-hour time", () => {
    const parsed = parseQuickTask("18:15 prep", baseDate);
    expect(parsed.start?.getHours()).toBe(18);
    expect(parsed.start?.getMinutes()).toBe(15);
    expect(parsed.title).toBe("prep");
  });

  it("collects tags and energy", () => {
    const parsed = parseQuickTask("write summary ^H #focus", baseDate);
    expect(parsed.energy).toBe("HIGH");
    expect(parsed.tags).toEqual(["focus"]);
  });
});

```

## `tests/validation.test.ts`

```ts
import { describe, expect, it } from "vitest";

import { dumpCreateSchema, noteCreateSchema, taskCreateSchema } from "@/lib/validation";

const todayISO = new Date("2024-05-20T00:00:00.000Z").toISOString();

describe("taskCreateSchema", () => {
  it("accepts minimal payload", () => {
    const result = taskCreateSchema.safeParse({
      title: "Test task",
      date: todayISO,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid bucket", () => {
    const result = taskCreateSchema.safeParse({ title: "Oops", date: todayISO, bucket: "INVALID" });
    expect(result.success).toBe(false);
  });
});

describe("noteCreateSchema", () => {
  it("requires title and date", () => {
    const result = noteCreateSchema.safeParse({ title: "Note", date: todayISO });
    expect(result.success).toBe(true);
  });
});

describe("dumpCreateSchema", () => {
  it("requires a title", () => {
    const result = dumpCreateSchema.safeParse({ title: "Idea", date: todayISO });
    expect(result.success).toBe(true);
  });
});

```

## `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "types": [
      "vitest/globals",
      "@types/node",
      "@types/react",
      "@types/react-dom"
    ],
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": [
        "./*"
      ]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    "**/*.cjs",
    "**/*.mjs"
  ],
  "exclude": [
    "node_modules"
  ]
}

```

## `vitest.config.ts`

```
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});

```

