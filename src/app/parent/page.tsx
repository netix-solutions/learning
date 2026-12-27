import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { FitBox } from "@/components/app/FitBox";
import { FamilyBoard } from "@/components/parent/FamilyBoard";
import { ParentHeader } from "@/components/ParentHeader";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/ui/Icon";
import { SunBook } from "@/components/ui/Art";
import { RemoveChildButton } from "@/components/RemoveChildButton";
import { OpenChildButton } from "@/components/OpenChildButton";
import { KidQrButton } from "@/components/KidQrButton";
import { AddChildForm } from "@/components/forms/AddChildForm";
import { TrialOnboarding } from "@/components/billing/TrialOnboarding";
import { NoPlanInApp } from "@/components/native/NoPlanInApp";
import { isNativeRequest } from "@/lib/native-request";
import { getParentEntitlement } from "@/lib/entitlement";
import { priceForKids, formatCents } from "@/lib/billing";
import { gradeLabel, type ChildOverview } from "@/lib/types";

export default async function ParentDashboard() {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "parent") redirect("/home");

  const { data } = await supabase.rpc("get_my_children");
  const children = (data as ChildOverview[]) ?? [];

  const ent = await getParentEntitlement(user.id);
  const native = await isNativeRequest();

  // New account, billing on, no trial yet → mandatory onboarding: pick how many
  // kids, go to Stripe, THEN create the kids' logins. Show only this gate.
  if (ent.billingEnabled && ent.reason === "needs_subscription") {
    return (
      <>
        <ParentHeader />
        <main className="app-screen wrap parent-page">
          <FitBox min={0.5}>
          <h1>Welcome, {profile.display_name}!</h1>
          {native ? <NoPlanInApp /> : (
            <>
              <p className="parent-lede">
                One quick step to start your free trial. Then you&apos;ll set up your
                kids&apos; logins.
              </p>
              <TrialOnboarding />
            </>
          )}
          </FitBox>
        </main>
      </>
    );
  }

  const planLabel = !ent.billingEnabled
    ? "Free for a limited time"
    : ent.reason === "grandfathered"
      ? "Founding family · free"
      : ent.reason === "coupon"
        ? "Free with code"
        : ent.reason === "trialing"
          ? "Free trial active"
          : ent.reason === "subscribed"
            ? `${formatCents(priceForKids(Math.max(1, ent.kids)))}/mo`
            : "Subscribe to unlock";

  return (
    <>
      <ParentHeader current="family" />
      <main className="app-screen wrap parent-page">
        <FamilyBoard
          heading={
            <>
              <h1>Hi, {profile.display_name}!</h1>
              <p className="parent-lede">
                <span>Here&apos;s how your learners are doing. </span>
                {!native && <Link href="/parent/billing">{planLabel}</Link>}
              </p>
            </>
          }
          addChild={
            <section className="add-child">
              {children.length === 0 && (
                <div className="empty-family">
                  <SunBook className="w-full" />
                  <div>
                    <h2>Add your first child</h2>
                    <p>Create a fun username and PIN so they can log in and start learning.</p>
                  </div>
                </div>
              )}
              <AddChildPanel />
            </section>
          }
          cards={children.map((c) => ({ key: c.id, node: <ChildCard child={c} /> }))}
        />
      </main>
    </>
  );
}

function ChildCard({ child: c }: { child: ChildOverview }) {
  const accuracy = c.total_attempts > 0 ? Math.round((c.total_correct / c.total_attempts) * 100) : 0;
  return (
    <article className="child-card">
      <div className="child-card-top">
        <div className="child-card-face">
          <Avatar id={c.avatar} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <h2>{c.display_name}</h2>
          <p>
            {gradeLabel(c.grade)}, logs in as <strong>{c.username}</strong>
          </p>
        </div>
        <RemoveChildButton childId={c.id} name={c.display_name} />
      </div>
      <dl className="p-stats">
        <Stat label="Questions tried" value={c.total_attempts} />
        <Stat label="Correct" value={c.total_correct} />
        <Stat label="Accuracy" value={`${accuracy}%`} />
      </dl>
      <div className="child-card-actions">
        <OpenChildButton childId={c.id} name={c.display_name} />
        <Link href={`/parent/child/${c.id}`} className="p-button p-button-soft">
          View progress
          <Icon name="right" />
        </Link>
        <KidQrButton childId={c.id} name={c.display_name} />
      </div>
    </article>
  );
}

function AddChildPanel() {
  return (
    <div className="add-child-body">
      <p>
        You manage your child&apos;s login. They sign in with just a username and PIN,
        no email needed.
      </p>
      <AddChildForm />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
