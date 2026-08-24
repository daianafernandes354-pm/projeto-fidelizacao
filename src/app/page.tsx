import { redirect } from "next/navigation";
import { getSessionMerchantId } from "@/lib/session";

export default function Home() {
  redirect(getSessionMerchantId() ? "/pos" : "/login");
}
