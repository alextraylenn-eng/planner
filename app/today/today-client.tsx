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
