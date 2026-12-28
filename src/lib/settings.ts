import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";

const ROW_ID = "singleton";

/**
 * The operator's billing switch, and when charging first started. Stored in
 * app_settings, so it flips from /admin with no redeploy. Accounts made before
 * `freeBefore` stay free. Falls back to the env vars when the row can't be read.
 * Cached per request (React cache) to dedupe within a single render.
 */
export const getBillingSettings = cache(async (): Promise<{ billingOn: boolean; freeBefore: string | null }> => {
  try {
    const { data, error } = await createAdminClient()
      .from("app_settings")
      .select("billing_enabled, free_before")
      .eq("id", ROW_ID)
      .maybeSingle();
    if (error) throw error;
    if (data) return { billingOn: !!data.billing_enabled, freeBefore: data.free_before ?? null };
  } catch (err) {
    console.error("[billing] could not read app_settings", err);
  }
  return { billingOn: process.env.BILLING_ENABLED === "true", freeBefore: process.env.BILLING_LAUNCH_AT || null };
});

export const isBillingOn = async () => (await getBillingSettings()).billingOn;

/**
 * Set the billing switch (caller must authorize; see adminSetBilling). The first
 * time it goes on, every account that already exists is marked free for good.
 */
export async function setBillingOn(enabled: boolean): Promise<{ error: string | null }> {
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { error } = await admin.from("app_settings").upsert({ id: ROW_ID, billing_enabled: enabled, updated_at: now });
  if (error) return { error: "Could not save the setting." };
  if (enabled) {
    const { error: dateError } = await admin.from("app_settings").update({ free_before: now }).eq("id", ROW_ID).is("free_before", null);
    if (dateError) return { error: "Could not save the setting." };
  }
  return { error: null };
}
