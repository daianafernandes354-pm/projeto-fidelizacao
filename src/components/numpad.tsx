"use client";

import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumpadProps {
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  disabled?: boolean;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];

export function Numpad({ value, onChange, maxLength, disabled }: NumpadProps) {
  function press(key: string) {
    if (disabled) return;
    if (key === "back") {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === "") return;
    if (value.length >= maxLength) return;
    onChange(value + key);
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {KEYS.map((key, i) =>
        key === "" ? (
          <div key={i} />
        ) : (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={() => press(key)}
            className={cn(
              "h-16 rounded-xl border border-border bg-card text-2xl font-semibold transition-colors active:scale-[0.97] disabled:opacity-50",
              "hover:bg-muted flex items-center justify-center"
            )}
          >
            {key === "back" ? <Delete className="h-6 w-6" /> : key}
          </button>
        )
      )}
    </div>
  );
}
