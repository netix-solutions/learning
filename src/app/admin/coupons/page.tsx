import { redirect } from "next/navigation";
import { getAdminCoupons, isAdminAuthed, type AdminCoupon } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { AdminCouponForm } from "@/components/admin/AdminCouponForm";
import { CouponActions } from "@/components/admin/CouponActions";

export const metadata = { title: "Codes · SunSharp Admin" };
export const dynamic = "force-dynamic";

function fmtDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function perk(c: AdminCoupon) {
  if (c.kind === "free")
    return c.maxKids ? `Free, up to ${c.maxKids} kids` : "Free, any number of kids";
  return `${c.trialDays}-day free trial`;
}

export default async function AdminCouponsPage({ searchParams }: PageProps<"/admin/coupons">) {
  const { made } = await searchParams;
  if (!(await isAdminAuthed())) redirect("/admin/login");

  const coupons = await getAdminCoupons();

  return (
    <AdminShell active="coupons">
      <h1 className="font-display text-3xl font-bold text-slate-800">Free codes</h1>
      <p className="mt-1 text-slate-500">
        Hand out a code or its link. A family that uses it needs no card and stays free until you expire the code.
      </p>

      {/* Create */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-display text-xl font-bold text-slate-800">
          New code
        </h2>
        <AdminCouponForm />
        {typeof made === "string" && coupons.some((c) => c.code === made) && (
          <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">
            Code <span className="font-mono">{made}</span> is ready. Copy its link below.
          </p>
        )}
      </section>

      {/* List */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-xl font-bold text-slate-800">
          Your codes
        </h2>
        {coupons.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-500">
            No codes yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex flex-wrap items-center gap-4 border-b border-slate-100 p-4 last:border-b-0"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800">
                      {c.code}
                    </span>
                    {!c.active && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                        expired
                      </span>
                    )}
                  </div>
                  <div className="mt-1 truncate text-sm text-slate-500">
                    {perk(c)}
                    {c.description ? ` · ${c.description}` : ""}
                    {c.expiresAt ? ` · expires ${fmtDate(c.expiresAt)}` : ""}
                  </div>
                </div>
                <div className="ml-auto flex items-center gap-6 text-center">
                  <div>
                    <div className="font-display text-sm font-bold text-slate-800">
                      {c.families}
                      {c.maxRedemptions ? ` of ${c.maxRedemptions}` : ""}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      {c.families === 1 && !c.maxRedemptions ? "family" : "families"}
                    </div>
                  </div>
                  <CouponActions code={c.code} active={c.active} free={c.kind === "free"} families={c.families} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
