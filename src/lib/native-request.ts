import "server-only";
import { headers } from "next/headers";
import { isNativeUserAgent } from "@/lib/native-app";

/** Did this request come from inside the iPhone and iPad app? */
export async function isNativeRequest() {
  return isNativeUserAgent((await headers()).get("user-agent"));
}
