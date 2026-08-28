"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LogIn, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TierBadge } from "@/components/kennel/tier-badge";
import type { BehaviorTier, DogWithStay } from "@/lib/kennel/types";

const TIER_FILTERS: { value: BehaviorTier | "ALL"; label: string }[] = [
  { value: "ALL", label: "Todos" },
  { value: "GREEN", label: "Sociável" },
  { value: "YELLOW", label: "Atenção" },
  { value: "RED", label: "Reativo" },
];

export function BoardClient({ dogs }: { dogs: DogWithStay[] }) {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<BehaviorTier | "ALL">("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dogs.filter((dog) => {
      if (tier !== "ALL" && dog.behavior_tier !== tier) return false;
      if (!q) return true;
      return dog.name.toLowerCase().includes(q) || dog.tutor_name.toLowerCase().includes(q);
    });
  }, [dogs, query, tier]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por cão ou tutor"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Link href="/canil/caes/novo">
          <Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Novo cão
          </Button>
        </Link>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {TIER_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setTier(f.value)}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              tier === f.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nenhum cão encontrado.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dog) => (
            <Link
              key={dog.id}
              href={`/canil/caes/${dog.id}`}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold leading-tight">{dog.name}</p>
                  <p className="text-xs text-muted-foreground">{dog.breed || "Raça não informada"}</p>
                </div>
                <TierBadge tier={dog.behavior_tier} />
              </div>
              <p className="text-xs text-muted-foreground">Tutor: {dog.tutor_name}</p>
              {dog.active_stay ? (
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
                  <LogIn className="h-3.5 w-3.5" />
                  No canil hoje
                </span>
              ) : (
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  Sem estadia ativa
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
