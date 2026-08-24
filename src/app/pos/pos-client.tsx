"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Gift, LogOut, Settings, Stamp, UserPlus, X } from "lucide-react";
import { Numpad } from "@/components/numpad";
import { StampProgress } from "@/components/stamp-progress";
import { Button } from "@/components/ui/button";
import { formatPhone } from "@/lib/utils";
import type { Customer } from "@/lib/types";
import { addStamp, lookupCustomer, logoutAction, redeemReward } from "./actions";

interface Merchant {
  id: string;
  name: string;
  reward_text: string;
  stamps_required: number;
}

const PHONE_MAX = 11;
const PHONE_MIN = 10;

type Toast = { text: string; variant: "success" | "error" } | null;

export function PosClient({ merchant }: { merchant: Merchant }) {
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [searched, setSearched] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [isPending, startTransition] = useTransition();
  const resetTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (phone.length < PHONE_MIN) {
      setCustomer(null);
      setSearched(false);
      return;
    }

    const timer = setTimeout(() => {
      startTransition(async () => {
        try {
          const found = await lookupCustomer(phone);
          setCustomer(found);
          setSearched(true);
        } catch {
          setToast({ text: "Erro ao buscar cliente", variant: "error" });
        }
      });
    }, 250);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  function reset() {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setPhone("");
    setCustomer(null);
    setSearched(false);
  }

  function handleStamp() {
    if (phone.length < PHONE_MIN || isPending) return;
    startTransition(async () => {
      try {
        const updated = await addStamp(phone);
        setCustomer(updated);
        setSearched(true);
        setToast({ text: `Selo adicionado! ${updated.current_stamps}/${merchant.stamps_required}`, variant: "success" });

        if (updated.current_stamps < merchant.stamps_required) {
          resetTimer.current = setTimeout(reset, 1600);
        }
      } catch {
        setToast({ text: "Erro ao adicionar selo", variant: "error" });
      }
    });
  }

  function handleRedeem() {
    if (!customer || isPending) return;
    startTransition(async () => {
      try {
        const updated = await redeemReward(customer.id);
        setCustomer(updated);
        setToast({ text: "Prêmio resgatado!", variant: "success" });
        resetTimer.current = setTimeout(reset, 1600);
      } catch {
        setToast({ text: "Erro ao resgatar prêmio", variant: "error" });
      }
    });
  }

  const canRedeem = !!customer && customer.current_stamps >= merchant.stamps_required;
  const showCustomerCard = phone.length >= PHONE_MIN && searched;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col p-4">
      <header className="flex items-center justify-between py-3">
        <div>
          <p className="text-xs text-muted-foreground">Caixa</p>
          <h1 className="text-lg font-semibold leading-tight">{merchant.name}</h1>
        </div>
        <div className="flex gap-1">
          <Link href="/admin">
            <Button variant="ghost" size="icon" aria-label="Configurações">
              <Settings className="h-5 w-5" />
            </Button>
          </Link>
          <form action={logoutAction}>
            <Button variant="ghost" size="icon" aria-label="Sair" type="submit">
              <LogOut className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
          <span className="text-2xl font-semibold tracking-wide">
            {phone.length ? formatPhone(phone) : "Telefone do cliente"}
          </span>
          {phone.length > 0 && (
            <button
              type="button"
              onClick={reset}
              aria-label="Limpar"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {showCustomerCard && (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                {customer ? (
                  `${customer.current_stamps}/${merchant.stamps_required} selos`
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" /> Novo cliente
                  </>
                )}
              </span>
              {customer && customer.total_rewards_claimed > 0 && (
                <span className="text-xs text-muted-foreground">
                  {customer.total_rewards_claimed} prêmio(s) resgatado(s)
                </span>
              )}
            </div>
            <StampProgress current={customer?.current_stamps ?? 0} required={merchant.stamps_required} />
          </div>
        )}

        {toast && (
          <div
            className={`rounded-lg px-4 py-2 text-center text-sm font-medium ${
              toast.variant === "success" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
            }`}
          >
            {toast.text}
          </div>
        )}

        <div className="mt-auto flex flex-col gap-3">
          {canRedeem ? (
            <Button size="xl" variant="success" className="w-full" onClick={handleRedeem} disabled={isPending}>
              <Gift className="h-6 w-6" />
              Resgatar: {merchant.reward_text}
            </Button>
          ) : (
            <Button
              size="xl"
              className="w-full"
              onClick={handleStamp}
              disabled={phone.length < PHONE_MIN || isPending}
            >
              <Stamp className="h-6 w-6" />
              Adicionar Selo
            </Button>
          )}

          <Numpad value={phone} onChange={setPhone} maxLength={PHONE_MAX} disabled={isPending} />
        </div>
      </div>
    </div>
  );
}
