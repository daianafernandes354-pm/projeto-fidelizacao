"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateSettings } from "./actions";
import type { Merchant } from "@/lib/types";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Salvando..." : "Salvar alterações"}
    </Button>
  );
}

export function SettingsForm({ merchant }: { merchant: Merchant }) {
  const [state, formAction] = useFormState(updateSettings, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Nome da loja</Label>
        <Input id="name" name="name" defaultValue={merchant.name} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="reward_text">Descrição do prêmio</Label>
        <Input id="reward_text" name="reward_text" defaultValue={merchant.reward_text} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="stamps_required">Selos necessários</Label>
        <Input
          id="stamps_required"
          name="stamps_required"
          type="number"
          min={1}
          max={100}
          defaultValue={merchant.stamps_required}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="pin_code">PIN do caixa</Label>
        <Input
          id="pin_code"
          name="pin_code"
          inputMode="numeric"
          pattern="\d{4,8}"
          defaultValue={merchant.pin_code}
          required
        />
      </div>

      {state?.error && <p className="text-sm font-medium text-destructive">{state.error}</p>}
      {state?.success && <p className="text-sm font-medium text-success">Alterações salvas!</p>}

      <SaveButton />
    </form>
  );
}
