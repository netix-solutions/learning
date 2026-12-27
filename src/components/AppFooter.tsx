"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { isNativeApp } from "@/lib/native-app";
import { isAppRoute } from "@/lib/student-routes";

const never = () => () => {};

/**
 * App screens fill the display, so only ordinary web pages carry a footer. The
 * iPhone and iPad app never does: the footer links to prices.
 */
export function AppFooter() {
  const native = useSyncExternalStore(never, isNativeApp, () => false);
  const appScreen = isAppRoute(usePathname());
  return native || appScreen ? null : <SiteFooter />;
}
