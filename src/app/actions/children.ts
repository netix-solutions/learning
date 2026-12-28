"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { childEmail, childPassword, getSessionProfile } from "@/lib/auth";
import { MAX_KIDS } from "@/lib/billing";
import { syncSubscriptionSeats } from "@/lib/billing-sync";
import { getParentEntitlement } from "@/lib/entitlement";
import { isNativeRequest } from "@/lib/native-request";
import { DEFAULT_AVATAR, FREE_AVATARS, GRADES, type Grade } from "@/lib/types";

export type ChildFormState = {
  error: string | null;
  success: string | null;
  /** The new child, so the page can offer to start playing right away. */
  child?: { id: string; name: string };
};

/** Confirm the caller is a signed-in parent; returns their user id. */
async function requireParent(): Promise<
  { parentId: string } | { error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "parent")
    return { error: "Only a parent account can do that." };

  return { parentId: user.id };
}

/** Parent creates a new child login (username + PIN). */
export async function createChild(
  _prev: ChildFormState,
  formData: FormData,
): Promise<ChildFormState> {
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error, success: null };

  const displayName = String(formData.get("display_name") ?? "").trim();
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const grade = String(formData.get("grade") ?? "") as Grade;
  const pin = String(formData.get("pin") ?? "").trim();
  const avatar = String(formData.get("avatar") ?? DEFAULT_AVATAR);

  if (!displayName) return { error: "Add your child's first name.", success: null };
  if (!/^[a-z0-9]{3,20}$/.test(username))
    return {
      error: "Username must be 3–20 letters or numbers (no spaces).",
      success: null,
    };
  if (!GRADES.includes(grade))
    return { error: "Pick a grade.", success: null };
  if (!/^\d{4}$/.test(pin))
    return { error: "PIN must be exactly 4 digits.", success: null };

  const native = await isNativeRequest();
  const ent = await getParentEntitlement(auth.parentId);
  if (!ent.entitled) return { error: "Start your plan first, then add your children.", success: null };
  if (ent.kids >= MAX_KIDS) return { error: `An account can have up to ${MAX_KIDS} children.`, success: null };
  if (ent.codeKids != null && ent.kids >= ent.codeKids)
    return { error: `Your code covers up to ${ent.codeKids} ${ent.codeKids === 1 ? "child" : "children"}. Contact us to add more.`, success: null };

  const safeAvatar = FREE_AVATARS.includes(avatar) ? avatar : DEFAULT_AVATAR;
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email: childEmail(username),
    password: childPassword(pin),
    email_confirm: true,
    user_metadata: {
      role: "student",
      display_name: displayName,
      username,
      grade,
      avatar: safeAvatar,
    },
  });

  if (error || !data.user) {
    const msg = error?.message ?? "";
    if (/already|registered|exists/i.test(msg))
      return { error: `Username "${username}" is taken — try another.`, success: null };
    return { error: "Could not create that login. Please try again.", success: null };
  }

  const { error: linkError } = await admin
    .from("parent_child")
    .insert({ parent_id: auth.parentId, child_id: data.user.id });

  if (linkError) {
    // Roll back the orphaned auth user so usernames don't get stuck.
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "Could not link that child. Please try again.", success: null };
  }

  // Match the plan to the new number of kids. The app never takes a payment.
  const plan = ent.reason === "subscribed" || ent.reason === "trialing" || native
    ? await syncSubscriptionSeats(auth.parentId, { charge: !native })
    : null;
  if (plan && !native) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: plan.error, success: null };
  }

  // No revalidatePath: re-rendering this page in place left the button on
  // "Adding…" for good about one time in four. The form links onward instead.
  return {
    error: null,
    success: `${displayName} is ready! Username: ${username} · PIN: ${pin}`,
    child: { id: data.user.id, name: displayName },
  };
}

/** Parent removes a child they own. */
export async function removeChild(childId: string): Promise<{ error: string | null }> {
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const admin = createAdminClient();
  const { data: link } = await admin
    .from("parent_child")
    .select("child_id")
    .eq("parent_id", auth.parentId)
    .eq("child_id", childId)
    .maybeSingle();

  if (!link) return { error: "That child isn't on your account." };

  // Deleting the auth user cascades to profile, attempts, badges, and link.
  const { error } = await admin.auth.admin.deleteUser(childId);
  if (error) return { error: "Could not remove that child." };

  // Drop the freed-up seat from the subscription (no-op unless billing is live).
  await syncSubscriptionSeats(auth.parentId, { charge: false });

  revalidatePath("/parent");
  return { error: null };
}

/**
 * Change a child's picture to one of the free ones: a child changes their own,
 * and a parent passes the id of a child on their account. Characters bought in
 * the shop are worn through the shop, which goes back to this picture later.
 */
export async function changeAvatar(avatar: string, childId?: string): Promise<{ error: string | null }> {
  if (!FREE_AVATARS.includes(avatar)) return { error: "Pick one of the pictures." };
  const failed = { error: "That picture could not be saved. Please try again." };

  if (childId === undefined) {
    const { user, profile, supabase } = await getSessionProfile();
    if (!user || profile?.role !== "student") return { error: "Please sign in again." };
    const { data, error } = await supabase.from("profiles").update({ avatar }).eq("id", user.id).select("id");
    if (error || !data?.length) return failed;
  } else {
    const auth = await requireParent();
    if ("error" in auth) return { error: auth.error };
    const admin = createAdminClient();
    const { data: link } = await admin
      .from("parent_child")
      .select("child_id")
      .eq("parent_id", auth.parentId)
      .eq("child_id", childId)
      .maybeSingle();
    if (!link) return { error: "That child isn't on your account." };
    const { data, error } = await admin.from("profiles").update({ avatar }).eq("id", childId).eq("role", "student").select("id");
    if (error || !data?.length) return failed;
  }

  revalidatePath("/home");
  revalidatePath("/parent", "layout");
  return { error: null };
}
