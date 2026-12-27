import { NextResponse, type NextRequest } from "next/server";
import { isNativeUserAgent } from "@/lib/native-app";
import { updateSession } from "@/lib/supabase/middleware";

// Inside the iPhone and iPad app, the marketing and pricing pages give way to
// the app's own screens. Prices and Stripe checkout must not appear there.
const NATIVE_ROUTES: Record<string, string> = {
  "/": "/welcome",
  "/about": "/welcome",
  "/pricing": "/welcome",
  "/parent/billing": "/parent/account",
};

// Next.js 16 request proxy (formerly "middleware"). Keeps the Supabase
// session fresh before requests reach pages.
export default async function proxy(request: NextRequest) {
  const instead = NATIVE_ROUTES[request.nextUrl.pathname];
  if (instead && isNativeUserAgent(request.headers.get("user-agent"))) {
    return NextResponse.redirect(new URL(instead, request.url));
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Run on everything except static assets and image files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
