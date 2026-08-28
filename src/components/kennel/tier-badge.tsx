import { PawPrint, ShieldAlert, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { TIER_BADGE_CLASS, TIER_LABEL } from "@/lib/kennel/format";
import type { BehaviorTier } from "@/lib/kennel/types";

const TIER_ICON = {
  GREEN: PawPrint,
  YELLOW: AlertTriangle,
  RED: ShieldAlert,
} as const;

export function TierBadge({ tier, className }: { tier: BehaviorTier; className?: string }) {
  const Icon = TIER_ICON[tier];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        TIER_BADGE_CLASS[tier],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {TIER_LABEL[tier]}
    </span>
  );
}
