import { redirect } from "next/navigation";
import { getSessionMerchantId } from "@/lib/session";
import { PinLogin } from "./pin-login";

export default function LoginPage() {
  if (getSessionMerchantId()) {
    redirect("/pos");
  }

  return <PinLogin />;
}
