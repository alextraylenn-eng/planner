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
