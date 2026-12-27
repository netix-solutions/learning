import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { isNativeRequest } from "@/lib/native-request";
import { PagedFlow } from "@/components/app/PagedFlow";
import { DeleteAccount } from "@/components/DeleteAccount";
import { LegalLinks } from "@/components/LegalLinks";
import { ParentHeader } from "@/components/ParentHeader";
import { ReminderSettings } from "@/components/native/ReminderSettings";
import { SupportCallout } from "@/components/SupportCallout";

export default async function AccountPage() {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "parent") redirect("/home");
  const native = await isNativeRequest();

  return (
    <>
      <ParentHeader current="account" />
      <main className="app-screen wrap parent-page">
        <div className="parent-top"><h1>Your account</h1></div>
        <PagedFlow label="Your account">
          {native && <ReminderSettings />}
          <section className="panel">
            <h2 className="mb-5">Need a hand?</h2>
            <SupportCallout showEmail />
            <p className="panel-fine">Signed in as {user.email}</p>
            <LegalLinks />
          </section>
          <DeleteAccount />
        </PagedFlow>
      </main>
    </>
  );
}
