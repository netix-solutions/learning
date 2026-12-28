import { redirect } from "next/navigation";
import { getMySteps } from "@/app/actions/journey";
import { getMyToys } from "@/app/actions/toys";
import { WorldScreen } from "@/components/world/WorldScreen";
import { getSessionProfile } from "@/lib/auth";

export const metadata = { title: "My world — SunSharp", robots: { index: false } };
export default async function WorldPage() {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/kids");
  if (profile?.role !== "student" || !profile.grade) redirect("/parent");
  const [steps, toys] = await Promise.all([getMySteps(), getMyToys().catch(() => undefined)]);
  return <WorldScreen studentId={user.id} steps={steps} avatar={profile.avatar} grade={profile.grade} toys={toys} />;
}
