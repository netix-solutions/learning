"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isNativeRequest } from "@/lib/native-request";
import { getStripe } from "@/lib/stripe";
import type { FormState } from "@/app/actions/auth";

const FAILED = "We couldn't delete your account. Please try again, or contact support.";

/**
 * A parent closes the family account. Needs their password again, because a
 * signed-in device may be in a child's hands. Order matters: the plan stops
 * first, so nobody is charged for an account that is gone, and the parent goes
 * last, so a failure part way can simply be tried again.
 */
export async function deleteMyAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { error: "Please sign in again." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "parent") return { error: "Only a grown-up account can do that." };

  const { data: check, error: wrong } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: String(formData.get("password") ?? ""),
  });
  if (wrong || check.user?.id !== user.id) return { error: "That password didn't work." };

  const admin = createAdminClient();

  const { data: sub, error: subError } = await admin.from("subscriptions").select("stripe_subscription_id, status").eq("parent_id", user.id).maybeSingle();
  if (subError) return { error: FAILED };
  if (sub?.stripe_subscription_id && sub.status !== "canceled") {
    const stripe = getStripe();
    if (!stripe) return { error: FAILED };
    try {
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    } catch (error) {
      // Already gone at Stripe is fine; anything else could leave a live charge.
      if ((error as { code?: string }).code !== "resource_missing") {
        console.error("[account] could not cancel the plan", error);
        return { error: FAILED };
      }
    }
  }

  const { data: links, error: linkError } = await admin.from("parent_child").select("child_id").eq("parent_id", user.id);
  if (linkError) return { error: FAILED };
  const childIds = (links ?? []).map((link) => link.child_id as string);
  if (childIds.length) {
    // A child who is also on another grown-up's account stays with them.
    const { data: shared, error: sharedError } = await admin.from("parent_child").select("child_id").in("child_id", childIds).neq("parent_id", user.id);
    if (sharedError) return { error: FAILED };
    const kept = new Set((shared ?? []).map((link) => link.child_id as string));
    for (const id of childIds) {
      if (kept.has(id)) continue;
      // Removes the child's profile, attempts and rewards with it.
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) return { error: FAILED };
    }
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return { error: FAILED };

  // The account no longer exists, so this only clears this device's sign-in.
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  redirect((await isNativeRequest()) ? "/welcome" : "/");
}
