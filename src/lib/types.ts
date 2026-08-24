export interface Merchant {
  id: string;
  name: string;
  pin_code: string;
  reward_text: string;
  stamps_required: number;
  created_at: string;
}

export interface Customer {
  id: string;
  merchant_id: string;
  phone: string;
  current_stamps: number;
  total_rewards_claimed: number;
  last_visit_at: string;
  created_at: string;
}

export type StampLogType = "STAMP" | "REWARD_REDEEM";

export interface StampLog {
  id: string;
  merchant_id: string;
  customer_id: string;
  type: StampLogType;
  created_at: string;
}
