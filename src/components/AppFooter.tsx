"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { isAppRoute } from "@/lib/student-routes";

/** App screens fill the display, so only ordinary web pages carry a footer. */
export function AppFooter() {
  return isAppRoute(usePathname()) ? null : <SiteFooter />;
}
