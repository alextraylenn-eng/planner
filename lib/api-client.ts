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
