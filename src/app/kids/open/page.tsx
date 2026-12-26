import type { Metadata } from "next";
import { OpenWithCode } from "./OpenWithCode";

export const metadata: Metadata = {
  title: "Opening your account — SunSharp",
  robots: { index: false, follow: false },
};

/** Where a child's sign-in QR code lands. See lib/kid-code.ts. */
export default function KidCodePage() {
  return <OpenWithCode />;
}
