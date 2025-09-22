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
