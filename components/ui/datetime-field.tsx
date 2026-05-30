"use client";

import * as React from "react";
import { Calendar, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function splitDateTime(value: string): { date: string; time: string } {
  if (!value) return { date: "", time: "" };
  const [date, time = "00:00"] = value.split("T");
  return { date, time: time.slice(0, 5) };
}

function combineDateTime(date: string, time: string): string {
  if (!date) return "";
  return `${date}T${time || "00:00"}`;
}

export interface DateTimeFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  min?: string;
  max?: string;
  className?: string;
}

export function DateTimeField({
  id,
  value,
  onChange,
  required,
  min,
  max,
  className,
}: DateTimeFieldProps) {
  const dateRef = React.useRef<HTMLInputElement>(null);
  const timeRef = React.useRef<HTMLInputElement>(null);
  const { date, time } = splitDateTime(value);
  const minParts = splitDateTime(min ?? "");
  const maxParts = splitDateTime(max ?? "");

  const openPicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const input = ref.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  };

  const handleDateChange = (nextDate: string) => {
    onChange(combineDateTime(nextDate, time || "09:00"));
  };

  const handleTimeChange = (nextTime: string) => {
    onChange(combineDateTime(date, nextTime));
  };

  return (
    <div className={cn("flex gap-2", className)}>
      <div className="relative min-w-0 flex-1">
        <button
          type="button"
          onClick={() => openPicker(dateRef)}
          className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Open calendar"
        >
          <Calendar className="h-4 w-4" />
        </button>
        <Input
          ref={dateRef}
          id={id}
          type="date"
          required={required}
          value={date}
          min={minParts.date || undefined}
          max={maxParts.date || undefined}
          onChange={(e) => handleDateChange(e.target.value)}
          className="pl-10 [&::-webkit-calendar-picker-indicator]:hidden"
        />
      </div>
      <div className="relative w-[7.5rem] shrink-0">
        <button
          type="button"
          onClick={() => openPicker(timeRef)}
          className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Open time picker"
        >
          <Clock className="h-4 w-4" />
        </button>
        <Input
          ref={timeRef}
          type="time"
          required={required}
          value={time}
          onChange={(e) => handleTimeChange(e.target.value)}
          className="pl-10 [&::-webkit-calendar-picker-indicator]:hidden"
        />
      </div>
    </div>
  );
}
