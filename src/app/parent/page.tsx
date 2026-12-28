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
import { isNativeRequest } from "@/lib/native-request";
import { getParentEntitlement } from "@/lib/entitlement";
import { priceForKids, formatCents, restOfYearCents } from "@/lib/billing";
import { gradeLabel, type ChildOverview } from "@/lib/types";

/** /parent?add=1 opens on "Add a child". */
export default async function ParentDashboard({ searchParams }: PageProps<"/parent">) {
  const adding = (await searchParams).add === "1";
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
          <h1>{ent.codeEnded ? "Your free code has ended" : `Welcome, ${profile.display_name}!`}</h1>
          <p className="parent-lede">
            {ent.kids > 0
              ? "Start your free trial to keep going. Everything your kids earned is saved."
              : "One quick step to start your free trial. Then you’ll set up your kids’ logins."}
          </p>
          <TrialOnboarding kidsOnAccount={ent.kids} />
          </FitBox>
        </main>
      </>
    );
  }

  const planLabel = !ent.billingEnabled
    ? "Free for a limited time"
    : ent.reason === "grandfathered"
      ? "Early family, free"
      : ent.reason === "coupon"
        ? "Free with code"
        : ent.reason === "trialing"
          ? "Free trial active"
          : ent.reason === "subscribed"
            ? `${formatCents(priceForKids(Math.max(1, ent.kids)))} a year`
            : "Subscribe to unlock";

  // Say what another child costs before it is added.
  const nextYearly = `${formatCents(priceForKids(ent.kids + 1))} a year`;
  const addCost =
    ent.kids === 0
      ? null
      : ent.reason === "trialing"
        ? `Nothing to pay today. With one more child, your plan is ${nextYearly} after the trial.`
        : ent.reason === "subscribed"
          ? `Adding a child charges your card ${formatCents(restOfYearCents(ent.trialEndsAt))} now, for the rest of this year. Your plan then renews at ${nextYearly}.`
          : null;

  return (
    <>
      <ParentHeader current="family" />
      <main className="app-screen wrap parent-page">
        <FamilyBoard
          adding={adding}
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
              <AddChildPanel cost={addCost} />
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

function AddChildPanel({ cost }: { cost: string | null }) {
  return (
    <div className="add-child-body">
      <p>
        You manage your child&apos;s login. They sign in with just a username and PIN,
        no email needed.
      </p>
      <AddChildForm cost={cost} />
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
