import { redirect } from "next/navigation";
import { getSessionMerchantId, destroySession } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/server";
import { PosClient } from "./pos-client";

export default async function PosPage() {
  const merchantId = getSessionMerchantId();
  if (!merchantId) {
    redirect("/login");
  }

  const supabase = createServiceClient();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name, reward_text, stamps_required")
    .eq("id", merchantId)
    .maybeSingle();

  if (!merchant) {
    destroySession();
    redirect("/login");
  }

  return <PosClient merchant={merchant} />;
}
