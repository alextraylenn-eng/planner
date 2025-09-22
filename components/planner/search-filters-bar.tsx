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
