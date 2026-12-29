import { redirect } from "next/navigation";
import { getMyWizard } from "@/app/actions/wizard";
import { getWorldTime } from "@/app/actions/world-time";
import { WizardScreen } from "@/components/wizard/WizardScreen";
import { getSessionProfile } from "@/lib/auth";
import { WORLD_NAME } from "@/lib/wizard/spells";

export const metadata = { title: `${WORLD_NAME} — SunSharp`, robots: { index: false } };
export default async function WizardPage() {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/kids");
  if (profile?.role !== "student" || !profile.grade) redirect("/parent");
  const [book, time] = await Promise.all([getMyWizard().catch(() => null), getWorldTime()]);
  return <WizardScreen studentId={user.id} avatar={profile.avatar} grade={profile.grade} book={book} time={time} />;
}
