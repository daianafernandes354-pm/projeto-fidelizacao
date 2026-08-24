import { Coffee, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

interface StampProgressProps {
  current: number;
  required: number;
}

export function StampProgress({ current, required }: StampProgressProps) {
  const filled = Math.min(current, required);
  const cells = Array.from({ length: required }, (_, i) => i < filled);

  return (
    <div className="flex flex-wrap gap-2">
      {cells.map((isFilled, i) => {
        const isRewardCell = i === required - 1;
        return (
          <div
            key={i}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full border-2 transition-colors",
              isFilled
                ? "border-primary bg-primary text-primary-foreground"
                : "border-dashed border-border text-muted-foreground"
            )}
          >
            {isRewardCell ? <Gift className="h-5 w-5" /> : <Coffee className="h-5 w-5" />}
          </div>
        );
      })}
    </div>
  );
}
