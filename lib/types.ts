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
