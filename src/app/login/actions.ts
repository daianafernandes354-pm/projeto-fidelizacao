"use server";

import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { createSession } from "@/lib/session";

export async function loginWithPin(pin: string): Promise<{ error: string } | void> {
  if (!/^\d{4,8}$/.test(pin)) {
    return { error: "PIN inválido" };
  }

  let merchantId: string;
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("merchants")
      .select("id")
      .eq("pin_code", pin)
      .limit(1)
      .maybeSingle();

    if (error) {
      return { error: "Erro ao verificar PIN. Tente novamente." };
    }
    if (!data) {
      return { error: "PIN incorreto" };
    }
    merchantId = data.id;
  } catch {
    return { error: "Supabase não configurado. Verifique as variáveis de ambiente." };
  }

  createSession(merchantId);
  redirect("/pos");
}
