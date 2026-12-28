"use server";

// The buttons that call these reload the page themselves (see createChild for why).

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isNativeRequest } from "@/lib/native-request";
import { getStripe } from "@/lib/stripe";
import { setSubscriptionCancel } from "@/lib/billing-info";
import { createCheckoutUrl } from "@/lib/checkout";
import { applyCode, type CodeResult } from "@/lib/codes";

/** Paying with Stripe or a code is for the website. Apple does not allow it inside the app. */
const WEB_ONLY = { error: "Plans can't be changed in the app." };

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

async function requireParent(): Promise<
  | { parentId: string; email: string; name: string }
  | { error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again." };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, display_name")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "parent")
    return { error: "Only a parent account can manage billing." };
  return {
    parentId: user.id,
    email: user.email ?? "",
    name: profile.display_name,
  };
}

/**
 * Go to Stripe to enter a card and start the plan. `kids` is the number the
 * parent picked; without it, the kids already on the account.
 */
export async function startCheckout(kids?: number): Promise<{ error: string } | undefined> {
  if (await isNativeRequest()) return WEB_ONLY;
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const { count } = await createAdminClient()
    .from("parent_child")
    .select("*", { count: "exact", head: true })
    .eq("parent_id", auth.parentId);
  const res = await createCheckoutUrl({ id: auth.parentId, email: auth.email, name: auth.name }, Math.max(kids ?? 1, count ?? 0));
  if ("error" in res) return res;
  redirect(res.url);
}

/** Open the Stripe Billing Portal so a parent can manage/cancel their plan. */
export async function openBillingPortal(): Promise<{ error: string } | undefined> {
  if (await isNativeRequest()) return WEB_ONLY;
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const stripe = getStripe();
  if (!stripe) return { error: "Billing isn't set up yet." };

  const admin = createAdminClient();
  const { data: sub } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("parent_id", auth.parentId)
    .maybeSingle();
  if (!sub?.stripe_customer_id) return { error: "No subscription to manage yet." };

  let url: string;
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripe_customer_id,
      return_url: `${appUrl()}/parent/billing`,
    });
    url = session.url;
  } catch (err) {
    // Most often: the Stripe Billing Portal hasn't been configured yet.
    console.error("[billing] could not open portal", err);
    return { error: "Billing portal isn't available right now." };
  }
  redirect(url);
}

/** Parent cancels their own plan — stays active until the period ends. */
export async function cancelSubscription(): Promise<{ error: string } | undefined> {
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const res = await setSubscriptionCancel(auth.parentId, true);
  return res;
}

/** Parent undoes a pending cancellation — the plan keeps renewing. */
export async function resumeSubscription(): Promise<{ error: string } | undefined> {
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const res = await setSubscriptionCancel(auth.parentId, false);
  return res;
}

/** A parent uses a code on an account they already have. */
export async function redeemCoupon(code: string): Promise<CodeResult> {
  if (await isNativeRequest()) return WEB_ONLY;
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };
  return applyCode(code, auth.parentId);
}
