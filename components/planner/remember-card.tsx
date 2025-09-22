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
