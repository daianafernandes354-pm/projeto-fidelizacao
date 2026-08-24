import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Gift, Stamp, Users } from "lucide-react";
import { getSessionMerchantId } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { SettingsForm } from "./settings-form";

export default async function AdminPage() {
  const merchantId = getSessionMerchantId();
  if (!merchantId) {
    redirect("/login");
  }

  const supabase = createServiceClient();

  const [{ data: merchant }, { count: customerCount }, { count: stampCount }, { count: rewardCount }] =
    await Promise.all([
      supabase.from("merchants").select("*").eq("id", merchantId).maybeSingle(),
      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .eq("merchant_id", merchantId),
      supabase
        .from("stamp_logs")
        .select("id", { count: "exact", head: true })
        .eq("merchant_id", merchantId)
        .eq("type", "STAMP"),
      supabase
        .from("stamp_logs")
        .select("id", { count: "exact", head: true })
        .eq("merchant_id", merchantId)
        .eq("type", "REWARD_REDEEM"),
    ]);

  if (!merchant) {
    redirect("/login");
  }

  const stats = [
    { label: "Clientes", value: customerCount ?? 0, icon: Users },
    { label: "Selos dados", value: stampCount ?? 0, icon: Stamp },
    { label: "Prêmios resgatados", value: rewardCount ?? 0, icon: Gift },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-6 p-4">
      <header className="flex items-center gap-3 py-3">
        <Link href="/pos" aria-label="Voltar ao caixa">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-lg font-semibold">Configurações</h1>
      </header>

      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex flex-col items-center gap-1 p-3 text-center">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-lg font-semibold">{value}</span>
              <span className="text-[11px] leading-tight text-muted-foreground">{label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <SettingsForm merchant={merchant} />
        </CardContent>
      </Card>
    </div>
  );
}
