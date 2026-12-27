import { ParkBackdrop } from "@/components/app/ParkBackdrop";

/** The park stays put while a round loads, is played and ends. */
export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return <><ParkBackdrop />{children}</>;
}
