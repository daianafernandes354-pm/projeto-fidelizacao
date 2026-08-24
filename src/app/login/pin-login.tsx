"use client";

import { useState, useTransition } from "react";
import { Store } from "lucide-react";
import { Numpad } from "@/components/numpad";
import { loginWithPin } from "./actions";
import { cn } from "@/lib/utils";

const PIN_LENGTH = 4;

export function PinLogin() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange(next: string) {
    setError(null);
    setPin(next);

    if (next.length === PIN_LENGTH) {
      startTransition(async () => {
        const result = await loginWithPin(next);
        if (result?.error) {
          setError(result.error);
          setPin("");
        }
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Store className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-semibold">Entrar no caixa</h1>
        <p className="text-sm text-muted-foreground">Digite o PIN da loja</p>
      </div>

      <div className="flex gap-3" aria-hidden>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <div
            key={i}
            className={cn(
              "h-4 w-4 rounded-full border-2 border-primary transition-colors",
              i < pin.length && "bg-primary"
            )}
          />
        ))}
      </div>

      <div className="h-5 text-sm font-medium text-destructive">{error}</div>

      <div className="w-full max-w-xs">
        <Numpad value={pin} onChange={handleChange} maxLength={PIN_LENGTH} disabled={isPending} />
      </div>
    </div>
  );
}
