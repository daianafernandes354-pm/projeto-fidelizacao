"use client";

import { cn } from "@/lib/utils";
import { TIER_LABEL } from "@/lib/kennel/format";
import type { BehaviorTier } from "@/lib/kennel/types";

const TIERS: BehaviorTier[] = ["GREEN", "YELLOW", "RED"];

const ACTIVE_CLASS: Record<BehaviorTier, string> = {
  GREEN: "border-success bg-success text-success-foreground",
  YELLOW: "border-warning bg-warning text-warning-foreground",
  RED: "border-destructive bg-destructive text-destructive-foreground",
};

export function TierPicker({
  name,
  value,
  onChange,
}: {
  name: string;
  value: BehaviorTier;
  onChange: (tier: BehaviorTier) => void;
}) {
  return (
    <div className="flex gap-2">
      <input type="hidden" name={name} value={value} />
      {TIERS.map((tier) => (
        <button
          key={tier}
          type="button"
          onClick={() => onChange(tier)}
          className={cn(
            "flex-1 rounded-lg border-2 px-3 py-2.5 text-sm font-semibold transition-colors",
            value === tier ? ACTIVE_CLASS[tier] : "border-border bg-transparent text-muted-foreground hover:bg-muted"
          )}
        >
          {TIER_LABEL[tier]}
        </button>
      ))}
    </div>
  );
}
