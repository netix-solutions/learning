import { NextResponse, type NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import { syncSubscription } from "@/lib/stripe-sync";

export const runtime = "nodejs";

/**
 * Stripe sends the parent here after they enter a card. Save the new plan now,
 * so the next page is already unlocked even when the webhook is slower.
 */
export async function GET(request: NextRequest) {
  const next = new URL("/parent?status=success", process.env.NEXT_PUBLIC_APP_URL || request.url);
  if (request.nextUrl.searchParams.get("welcome") === "1") next.searchParams.set("welcome", "1");
  const id = request.nextUrl.searchParams.get("session_id") ?? "";
  if (id.startsWith("cs_")) {
    try {
      const session = await getStripe()?.checkout.sessions.retrieve(id);
      const sub = session?.subscription;
      if (sub) await syncSubscription(typeof sub === "string" ? sub : sub.id);
    } catch (err) {
      console.error("[billing] could not save the plan on return; the webhook will", err);
    }
  }
  return NextResponse.redirect(next);
}
