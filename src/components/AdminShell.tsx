import Link from "next/link";
import { SunBook } from "@/components/ui/Art";
import { adminSignOut } from "@/app/actions/admin";

/** Chrome shared by every signed-in admin page: brand, nav, sign-out. */
export function AdminShell({
  active,
  children,
}: {
  active: "dashboard" | "users" | "billing" | "coupons" | "shop" | "art";
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2 text-slate-800">
            <SunBook className="h-9 w-9" />
            <span className="font-display text-lg font-bold">
              SunSharp Admin
            </span>
          </Link>

          <nav className="order-3 flex w-full flex-wrap items-center gap-1 sm:order-none sm:ml-4 sm:w-auto text-sm font-semibold">
            <NavLink href="/admin" label="Dashboard" on={active === "dashboard"} />
            <NavLink href="/admin/users" label="Users" on={active === "users"} />
            <NavLink href="/admin/billing" label="Billing" on={active === "billing"} />
            <NavLink href="/admin/coupons" label="Coupons" on={active === "coupons"} />
            <NavLink href="/admin/shop" label="Shop" on={active === "shop"} />
            <NavLink href="/admin/art" label="Art" on={active === "art"} />
          </nav>

          <form action={adminSignOut} className="ml-auto">
            <button
              type="submit"
              className="btn-pop bg-white px-4 py-2 text-sm text-slate-600 ring-2 ring-slate-200 hover:text-slate-900"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}

function NavLink({ href, label, on }: { href: string; label: string; on: boolean }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 transition-colors ${
        on
          ? "bg-[var(--brand)] text-[var(--ink)]"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
      }`}
    >
      {label}
    </Link>
  );
}
