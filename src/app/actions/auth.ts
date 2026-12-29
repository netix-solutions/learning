"use server";

import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { childEmail, childPassword } from "@/lib/auth";
import { kidCodeUrl } from "@/lib/kid-code";
import { createCheckoutUrl } from "@/lib/checkout";
import { applyCode, checkCode } from "@/lib/codes";
import { familyDeviceParent, forgetFamilyDevice, rememberFamilyDevice } from "@/lib/family-device";
import { isNativeRequest } from "@/lib/native-request";
import { isBillingOn } from "@/lib/settings";
import { sendEmail } from "@/lib/email";
import { welcomeEmail } from "@/lib/email-templates";

export type FormState = { error: string | null };
export type ResetRequestState = { error: string | null; sent: boolean };
export type PhoneState = { error: string | null; saved: boolean };

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

// Coarse in-memory throttle for the kid→parent password check, so a child can't
// hammer parent-password guesses. Per serverless instance; Supabase also
// rate-limits auth, this is a cheap first line.
const switchHits = new Map<string, number[]>();
function switchRateLimited(id: string): boolean {
  const now = Date.now();
  const recent = (switchHits.get(id) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  switchHits.set(id, recent);
  return recent.length > 10;
}

/** Parent creates an account (email + password). */
export async function signUpParent(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!name) return { error: "Please enter your name." };
  if (!email) return { error: "Please enter your email." };
  // Optional. Support uses it to find a family by the number they call from.
  if (phone && phone.replace(/\D/g, "").length < 10)
    return { error: "Please check that phone number, or leave it empty." };
  if (password.length < 8)
    return { error: "Password must be at least 8 characters." };

  // On the website the same form picks the number of kids and takes a code.
  const paid = !(await isNativeRequest()) && (await isBillingOn());
  const code = paid ? String(formData.get("code") ?? "").trim() : "";
  if (code) {
    const problem = await checkCode(code);
    if (problem) return { error: problem };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role: "parent", display_name: name, phone } },
  });

  if (error) return { error: error.message };

  // Branded welcome email — best effort; never blocks or fails signup.
  await sendEmail({ to: email, ...welcomeEmail({ name }) }).catch(() => {});

  // Straight on to the card, unless a free code makes that unnecessary. If
  // either step fails, /parent offers it again.
  if (paid && data.user) {
    const applied = code ? await applyCode(code, data.user.id) : null;
    const free = applied && !("error" in applied) && applied.kind === "free";
    if (!free && !(applied && "error" in applied)) {
      const checkout = await createCheckoutUrl({ id: data.user.id, email, name }, formData.get("kids"), { justSignedUp: true });
      if ("url" in checkout) redirect(checkout.url);
    }
  }

  // ?welcome=1 lets the client fire the GA sign_up conversion on landing.
  redirect("/parent?welcome=1");
}

/**
 * Save (or update) the signed-in parent's cell phone into their auth metadata.
 * Used by the sign-in prompt for parents who created accounts before we asked
 * for a number. "Not now" saves an empty number, so they are asked only once.
 * updateUser merges into user_metadata, preserving role/name.
 */
export async function saveParentPhone(
  _prev: PhoneState,
  formData: FormData,
): Promise<PhoneState> {
  const declined = formData.has("declined");
  const phone = declined ? "" : String(formData.get("phone") ?? "").trim();
  if (!declined && phone.replace(/\D/g, "").length < 10)
    return { error: "Please enter a valid cell phone number.", saved: false };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again.", saved: false };

  const { error } = await supabase.auth.updateUser({ data: { phone } });
  if (error) return { error: error.message, saved: false };
  return { error: null, saved: true };
}

/** The signed-in student's current points (XP). Null for non-students. */
export async function getMyPoints(): Promise<number | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("xp, role")
    .eq("id", user.id)
    .single();
  if (data?.role !== "student") return null;
  return (data.xp as number) ?? 0;
}

export type KidQrResult = { error: string } | { dataUrl: string; name: string };

/**
 * Parent → kid, CROSS-DEVICE: mint a one-time login link for one of the
 * parent's own children and return it rendered as a QR code. The kid's
 * device scans it to open the child's account there — no username/PIN.
 *
 * Security: only a parent may call this and only for a child they own. We just
 * GENERATE the magic-link token here (single-use, ~1h, child-scoped) and hand
 * back a QR — we deliberately DON'T verify it, so the parent's own session on
 * this device is untouched. The kid's device uses the token up at /kids/open
 * (see openKidWithCode).
 */
export async function createKidLoginToken(childId: string): Promise<KidQrResult> {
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
    return { error: "Only a grown-up account can do that." };

  const admin = createAdminClient();

  // The parent may only open a child they actually own.
  const { data: link } = await admin
    .from("parent_child")
    .select("child_id")
    .eq("parent_id", user.id)
    .eq("child_id", childId)
    .maybeSingle();
  if (!link) return { error: "That child isn't on your account." };

  const { data: childProfile } = await admin
    .from("profiles")
    .select("display_name")
    .eq("id", childId)
    .maybeSingle();
  const name = childProfile?.display_name ?? "your child";

  const { data: childUser, error: childErr } =
    await admin.auth.admin.getUserById(childId);
  const childAuthEmail = childUser?.user?.email;
  if (childErr || !childAuthEmail) return { error: "Could not open that account." };

  const { data: linkData, error: genErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: childAuthEmail,
  });
  const tokenHash = linkData?.properties?.hashed_token;
  if (genErr || !tokenHash) return { error: "Could not make a code. Please try again." };

  const dataUrl = await QRCode.toDataURL(kidCodeUrl(appUrl(), tokenHash), {
    width: 640,
    margin: 2,
    errorCorrectionLevel: "M",
  });

  return { dataUrl, name };
}

/**
 * Kid's device: use up a scanned code and sign this device in as that child.
 * Runs as a POST from /kids/open, so merely loading the link never spends it.
 */
export async function openKidWithCode(token: string): Promise<{ error: string }> {
  const supabase = await createClient();
  const { error } = token
    ? await supabase.auth.verifyOtp({ token_hash: token, type: "magiclink" })
    : { error: true };
  if (error)
    return { error: "Each code works once and runs out after a while. Ask your grown-up for a new one." };
  redirect("/home");
}

/** Parent signs in. */
export async function signInParent(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password)
    return { error: "Please enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: "Hmm, that email or password didn't work." };
  redirect("/parent");
}

/** Kid signs in with username + PIN. */
export async function signInChild(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const pin = String(formData.get("pin") ?? "").trim();

  if (!username || !pin)
    return { error: "Type your username and your secret PIN!" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: childEmail(username),
    password: childPassword(pin),
  });

  if (error)
    return { error: "Oops! Check your username and PIN and try again." };
  redirect("/home");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  await forgetFamilyDevice();
  redirect((await isNativeRequest()) ? "/welcome" : "/");
}

/**
 * Parent forgot their password: email them a recovery link. The link lands on
 * /auth/confirm, which establishes a short-lived session and forwards to
 * /reset-password. We always report success (never reveal whether an email is
 * registered) — Supabase only sends if the account exists.
 */
export async function requestPasswordReset(
  _prev: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Please enter your email.", sent: false };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl()}/auth/confirm?next=/reset-password`,
  });
  // Surface only genuine config/transport failures; otherwise stay vague.
  if (error && error.status && error.status >= 500)
    return { error: "Something went wrong. Please try again.", sent: false };

  return { error: null, sent: true };
}

/**
 * Set a new password. Runs on /reset-password, where the recovery link has
 * already established a session (so updateUser is authorized). Also works as a
 * plain authed password change for a signed-in parent.
 */
export async function confirmPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 8)
    return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Those passwords don't match." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return {
      error: "Your reset link expired. Please request a new one.",
    };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  redirect("/parent");
}

/** Makes this device the child's. The caller has already checked that it may. */
async function openChildHere(
  supabase: Awaited<ReturnType<typeof createClient>>,
  childId: string,
): Promise<{ error: string } | undefined> {
  const admin = createAdminClient();
  const { data: childUser, error: childErr } =
    await admin.auth.admin.getUserById(childId);
  const childAuthEmail = childUser?.user?.email;
  if (childErr || !childAuthEmail)
    return { error: "Could not open that account." };

  // Admin-generate a one-time login token for the child, then consume it on the
  // current (cookie-bound) client so this device becomes the child's session.
  const { data: linkData, error: genErr } =
    await admin.auth.admin.generateLink({
      type: "magiclink",
      email: childAuthEmail,
    });
  const tokenHash = linkData?.properties?.hashed_token;
  if (genErr || !tokenHash) return { error: "Could not open that account." };

  const { error: verifyErr } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "magiclink",
  });
  if (verifyErr) return { error: "Could not open that account." };
}

/**
 * Parent → kid: open one of the parent's own children's accounts on this device
 * without the child typing their username/PIN. The parent is already
 * authenticated and must own the child; we mint a fresh child session via an
 * admin-generated magic link (no PIN needed) and swap the cookie session.
 */
export async function switchToChild(
  childId: string,
): Promise<{ error: string } | undefined> {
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

  const admin = createAdminClient();

  // The parent may only open a child they actually own.
  const { data: link } = await admin
    .from("parent_child")
    .select("child_id")
    .eq("parent_id", user.id)
    .eq("child_id", childId)
    .maybeSingle();
  if (!link) return { error: "That child isn't on your account." };

  const failed = await openChildHere(supabase, childId);
  if (failed) return failed;

  await rememberFamilyDevice(user.id);
  redirect("/home");
}

export type Player = { id: string; name: string; avatar: string };

/** The signed-in child, and the parent whose children may take turns on this device. */
async function familyHere() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const parentId = user ? await familyDeviceParent() : null;
  if (!user || !parentId) return null;

  const { data: links } = await createAdminClient()
    .from("parent_child")
    .select("child_id")
    .eq("parent_id", parentId);
  const childIds = (links ?? []).map((l) => l.child_id as string);
  // Only while one of that parent's children is the one playing.
  return childIds.includes(user.id) ? { supabase, parentId, childId: user.id, childIds } : null;
}

/** Who can take the next turn on this device. Null when it takes a PIN, a code or a grown-up. */
export async function getPlayers(): Promise<{ me: string; players: Player[] } | null> {
  const family = await familyHere();
  if (!family) return null;
  const { data } = await createAdminClient()
    .from("profiles")
    .select("id, display_name, avatar")
    .in("id", family.childIds)
    .order("created_at");
  return {
    me: family.childId,
    players: (data ?? []).map((p) => ({ id: p.id, name: p.display_name, avatar: p.avatar })),
  };
}

/**
 * Kid → brother or sister, on a device their parent handed over. The screen then
 * loads /home afresh, so nothing of the last child stays in memory.
 */
export async function switchToSibling(childId: string): Promise<{ error: string | null }> {
  const family = await familyHere();
  if (!family) return { error: "Ask a grown-up to switch for you." };
  if (!family.childIds.includes(childId)) return { error: "That child isn't on your account." };

  const failed = await openChildHere(family.supabase, childId);
  if (failed) return failed;
  await rememberFamilyDevice(family.parentId);
  return { error: null };
}

/** Clears the way for another child to log in here with a PIN or a code. Their other devices stay signed in. */
export async function leaveForNextKid() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  await forgetFamilyDevice();
}

/**
 * Kid → parent: from a child's device, hand control back to the parent. Gated by
 * the parent's own password (so a child can't switch on their own). We look up
 * the parent(s) linked to this child and sign in with the supplied password.
 */
export async function switchToParent(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (!password) return { error: "Enter your password." };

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
  if (profile?.role !== "student")
    return { error: "Only a kid account can do that." };

  if (switchRateLimited(user.id))
    return { error: "Too many tries. Please wait a minute and try again." };

  const admin = createAdminClient();
  const { data: links } = await admin
    .from("parent_child")
    .select("parent_id")
    .eq("child_id", user.id);
  const parentIds = (links ?? []).map((l) => l.parent_id as string);
  if (!parentIds.length)
    return { error: "No grown-up account is linked to this login." };

  // Try the password against each linked parent's email. A success swaps the
  // current child session for the parent's.
  for (const parentId of parentIds) {
    const { data: parentUser } = await admin.auth.admin.getUserById(parentId);
    const parentAuthEmail = parentUser?.user?.email;
    if (!parentAuthEmail) continue;
    const { error } = await supabase.auth.signInWithPassword({
      email: parentAuthEmail,
      password,
    });
    if (!error) redirect("/parent");
  }

  return { error: "That password didn't match. Please try again." };
}
