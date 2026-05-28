"use client";

import { useState } from "react";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

import * as React from "react";

interface FormDatePickerProps {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  label?: string;
  showTime?: boolean;
  defaultMonth?: Date;
  disableFuture?: boolean;
}

export function FormDatePicker({
  value,
  onChange,
  label,
  showTime = true,
  defaultMonth,
  disableFuture,
}: FormDatePickerProps) {
  const [isTimeEnabled, setIsTimeEnabled] = useState(
    value ? value.getHours() !== 0 || value.getMinutes() !== 0 : false,
  );

  const handleToggleTime = (enabled: boolean) => {
    setIsTimeEnabled(enabled);
    if (!enabled && value) {
      const d = new Date(value);
      d.setHours(0, 0, 0, 0);
      onChange(d);
    }
  };
  const handleTimeChange = (newTime: string) => {
    if (!value) return;

    const [hours, minutes] = newTime.split(":").map(Number);

    const d = new Date(value);
    d.setHours(hours, minutes, 0, 0);

    onChange(d);
  };
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wide text-navy">
          {label}
        </label>
      )}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal border border-gray-200 rounded-xl px-4 py-4 h-auto text-sm bg-white cursor-pointer",
              value ? "text-navy" : "text-muted",
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value
              ? isTimeEnabled
                ? format(value, "PPP, 'kl.' HH:mm", { locale: sv })
                : format(value, "PPP", { locale: sv })
              : "Välj datum"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-white shadow-md" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={onChange}
            locale={sv}
            captionLayout="dropdown"
            startMonth={new Date(1940, 0)}
            endMonth={new Date(new Date().getFullYear(), 11)}
            defaultMonth={defaultMonth}
            disabled={disableFuture ? { after: new Date() } : undefined}
          />
          {showTime && (
            <div className="p-3 border-t border-border flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-gray-700">
                Ange klockslag
              </span>
              <Switch
                checked={isTimeEnabled}
                onCheckedChange={handleToggleTime}
                className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-200"
              />
            </div>
          )}
          {showTime && isTimeEnabled && (
            <div className="p-3 border-t border-border flex items-center justify-between gap-4">
              <span className="text-sm font-medium">Klockslag:</span>
              <input
                type="time"
                className="flex h-9 w-24 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={value ? format(value, "HH:mm") : "12:00"}
                onChange={(e) => handleTimeChange(e.target.value)}
              />
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
