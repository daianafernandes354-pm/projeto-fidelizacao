import { getStore } from "@/lib/kennel/store";
import { ExecucaoClient } from "./execucao-client";

export default async function ExecucaoPage() {
  const feed = await getStore().listTodayFeed();
  return <ExecucaoClient feed={feed} />;
}
