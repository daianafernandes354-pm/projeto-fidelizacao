"use server";

import { revalidatePath } from "next/cache";
import { createServiceClient } from "@/lib/supabase/server";
import { getSessionMerchantId } from "@/lib/session";

export async function updateSettings(
  _prevState: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const merchantId = getSessionMerchantId();
  if (!merchantId) {
    return { error: "Sessão expirada" };
  }

  const name = String(formData.get("name") ?? "").trim();
  const rewardText = String(formData.get("reward_text") ?? "").trim();
  const stampsRequired = Number(formData.get("stamps_required"));
  const pinCode = String(formData.get("pin_code") ?? "").trim();

  if (!name) return { error: "Nome da loja é obrigatório" };
  if (!rewardText) return { error: "Descrição do prêmio é obrigatória" };
  if (!Number.isInteger(stampsRequired) || stampsRequired < 1 || stampsRequired > 100) {
    return { error: "Selos necessários deve ser um número entre 1 e 100" };
  }
  if (!/^\d{4,8}$/.test(pinCode)) {
    return { error: "PIN deve ter entre 4 e 8 dígitos" };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("merchants")
    .update({
      name,
      reward_text: rewardText,
      stamps_required: stampsRequired,
      pin_code: pinCode,
    })
    .eq("id", merchantId);

  if (error) {
    return { error: "Erro ao salvar. Tente novamente." };
  }

  revalidatePath("/admin");
  revalidatePath("/pos");
  return { success: true };
}
