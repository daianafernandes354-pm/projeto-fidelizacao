import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "pos_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12h shift

function secret() {
  return process.env.SESSION_SECRET ?? "dev-only-insecure-secret-change-me";
}

function sign(merchantId: string) {
  return createHmac("sha256", secret()).update(merchantId).digest("hex");
}

export function createSession(merchantId: string) {
  const value = `${merchantId}.${sign(merchantId)}`;
  cookies().set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function destroySession() {
  cookies().delete(COOKIE_NAME);
}

export function getSessionMerchantId(): string | null {
  const raw = cookies().get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const dotIndex = raw.lastIndexOf(".");
  if (dotIndex === -1) return null;

  const merchantId = raw.slice(0, dotIndex);
  const signature = raw.slice(dotIndex + 1);
  const expected = sign(merchantId);

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  return merchantId;
}
