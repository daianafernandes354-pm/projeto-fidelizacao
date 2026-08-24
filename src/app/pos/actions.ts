"use server";

import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { destroySession, getSessionMerchantId } from "@/lib/session";
import type { Customer } from "@/lib/types";

function requireMerchantId(): string {
  const merchantId = getSessionMerchantId();
  if (!merchantId) {
    redirect("/login");
  }
  return merchantId;
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export async function lookupCustomer(phone: string): Promise<Customer | null> {
  const merchantId = requireMerchantId();
  const cleanPhone = normalizePhone(phone);
  if (cleanPhone.length < 8) return null;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("merchant_id", merchantId)
    .eq("phone", cleanPhone)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function addStamp(phone: string): Promise<Customer> {
  const merchantId = requireMerchantId();
  const cleanPhone = normalizePhone(phone);
  if (cleanPhone.length < 8) {
    throw new Error("Telefone inválido");
  }

  const supabase = createServiceClient();

  const { data: existing, error: findError } = await supabase
    .from("customers")
    .select("*")
    .eq("merchant_id", merchantId)
    .eq("phone", cleanPhone)
    .maybeSingle();

  if (findError) throw new Error(findError.message);

  let customer: Customer;

  if (existing) {
    const { data, error } = await supabase
      .from("customers")
      .update({
        current_stamps: existing.current_stamps + 1,
        last_visit_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    customer = data;
  } else {
    const { data, error } = await supabase
      .from("customers")
      .insert({
        merchant_id: merchantId,
        phone: cleanPhone,
        current_stamps: 1,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    customer = data;
  }

  const { error: logError } = await supabase
    .from("stamp_logs")
    .insert({ merchant_id: merchantId, customer_id: customer.id, type: "STAMP" });
  if (logError) throw new Error(logError.message);

  return customer;
}

export async function redeemReward(customerId: string): Promise<Customer> {
  const merchantId = requireMerchantId();
  const supabase = createServiceClient();

  const { data: merchant, error: merchantError } = await supabase
    .from("merchants")
    .select("stamps_required")
    .eq("id", merchantId)
    .single();
  if (merchantError) throw new Error(merchantError.message);

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("*")
    .eq("id", customerId)
    .eq("merchant_id", merchantId)
    .single();
  if (customerError) throw new Error(customerError.message);

  if (customer.current_stamps < merchant.stamps_required) {
    throw new Error("Cliente ainda não completou o cartão");
  }

  const { data: updated, error: updateError } = await supabase
    .from("customers")
    .update({
      current_stamps: customer.current_stamps - merchant.stamps_required,
      total_rewards_claimed: customer.total_rewards_claimed + 1,
    })
    .eq("id", customerId)
    .select("*")
    .single();
  if (updateError) throw new Error(updateError.message);

  const { error: logError } = await supabase
    .from("stamp_logs")
    .insert({ merchant_id: merchantId, customer_id: customerId, type: "REWARD_REDEEM" });
  if (logError) throw new Error(logError.message);

  return updated;
}

export async function logoutAction() {
  destroySession();
  redirect("/login");
}
