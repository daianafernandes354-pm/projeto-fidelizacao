"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TierPicker } from "@/components/kennel/tier-picker";
import type { BehaviorTier, Dog } from "@/lib/kennel/types";

type FormState = { error?: string; success?: boolean };
type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Salvando..." : label}
    </Button>
  );
}

export function DogForm({ dog, action, submitLabel }: { dog?: Dog; action: Action; submitLabel: string }) {
  const [state, formAction] = useFormState(action, {});
  const [tier, setTier] = useState<BehaviorTier>(dog?.behavior_tier ?? "GREEN");

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Nome do cão</Label>
        <Input id="name" name="name" defaultValue={dog?.name} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="breed">Raça</Label>
        <Input id="breed" name="breed" defaultValue={dog?.breed ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tutor_name">Nome do tutor</Label>
        <Input id="tutor_name" name="tutor_name" defaultValue={dog?.tutor_name} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tutor_phone">Telefone do tutor</Label>
        <Input id="tutor_phone" name="tutor_phone" defaultValue={dog?.tutor_phone ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Nível de comportamento</Label>
        <TierPicker name="behavior_tier" value={tier} onChange={setTier} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="special_notes">Notas especiais</Label>
        <Textarea
          id="special_notes"
          name="special_notes"
          placeholder="Restrições de manejo, isolamento, alergias..."
          defaultValue={dog?.special_notes ?? ""}
        />
      </div>

      {state?.error && <p className="text-sm font-medium text-destructive">{state.error}</p>}
      {state?.success && <p className="text-sm font-medium text-success">Alterações salvas!</p>}

      <SaveButton label={submitLabel} />
    </form>
  );
}
