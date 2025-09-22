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
