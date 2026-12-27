import { ParkBackdrop } from "@/components/app/ParkBackdrop";

/** The same park as real practice, for looking at questions without an account. */
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return <><ParkBackdrop />{children}</>;
}
