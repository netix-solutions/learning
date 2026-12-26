import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { ParentHeader } from "@/components/ParentHeader";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/ui/Icon";
import { SunBook } from "@/components/ui/Art";
import { RemoveChildButton } from "@/components/RemoveChildButton";
import { OpenChildButton } from "@/components/OpenChildButton";
import { KidPhoneHandoff } from "@/components/KidPhoneHandoff";
import { AddChildForm } from "@/components/forms/AddChildForm";
import { TrialOnboarding } from "@/components/billing/TrialOnboarding";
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

  // New account, billing on, no trial yet → mandatory onboarding: pick how many
  // kids, go to Stripe, THEN create the kids' logins. Show only this gate.
  if (ent.billingEnabled && ent.reason === "needs_subscription") {
    return (
      <>
        <ParentHeader />
        <main className="wrap parent-page">
          <h1>Welcome, {profile.display_name}!</h1>
          <p className="parent-lede">
            One quick step to start your free trial. Then you&apos;ll set up your
            kids&apos; logins.
          </p>
          <TrialOnboarding />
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
      <ParentHeader
        current="family"
        tools={
          <KidPhoneHandoff
            kids={children.map((c) => ({
              id: c.id,
              display_name: c.display_name,
              avatar: c.avatar,
            }))}
          />
        }
      />
      <main className="wrap parent-page">
        <h1>Hi, {profile.display_name}!</h1>
        <p className="parent-lede">
          Here&apos;s how your learners are doing.{" "}
          <Link href="/parent/billing">{planLabel}</Link>
        </p>

        {children.length === 0 ? (
          <>
            <div className="empty-family">
              <SunBook className="w-full" />
              <div>
                <h2>Add your first child</h2>
                <p>Create a fun username and PIN so they can log in and start learning.</p>
              </div>
            </div>
            <section className="add-child">
              <h2>Create a child login</h2>
              <AddChildPanel />
            </section>
          </>
        ) : (
          <>
            <div className="child-list">
              {children.map((c) => {
                const accuracy =
                  c.total_attempts > 0
                    ? Math.round((c.total_correct / c.total_attempts) * 100)
                    : 0;
                return (
                  <article key={c.id} className="child-card">
                    <div className="child-card-face">
                      <div>
                        <Avatar id={c.avatar} className="h-full w-full" />
                      </div>
                    </div>
                    <div className="child-card-body">
                      <div className="child-card-top">
                        <div>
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
                        <Link href={`/parent/child/${c.id}`} className="p-button">
                          View progress
                          <Icon name="right" />
                        </Link>
                        <OpenChildButton childId={c.id} name={c.display_name} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <details className="add-child">
              <summary>
                <Icon name="plus" size={28} />
                Add another child
              </summary>
              <AddChildPanel />
            </details>
          </>
        )}
      </main>
    </>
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
