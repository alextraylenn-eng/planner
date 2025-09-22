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
