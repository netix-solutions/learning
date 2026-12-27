import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { isNativeRequest } from "@/lib/native-request";
import { OFFLINE_PRACTICE_URL } from "@/lib/native-app";
import { AuthLayout } from "@/components/AuthLayout";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Welcome — SunSharp", robots: { index: false } };

/** The first screen of the iPhone and iPad app. In a browser the home page does this job. */
export default async function WelcomePage() {
  if (!(await isNativeRequest())) redirect("/");
  const { profile } = await getSessionProfile();
  if (profile) redirect(profile.role === "parent" ? "/parent" : "/home");

  return (
    <AuthLayout tone="kid" title="A little practice. A big adventure." intro="Math, reading and science, with something to build along the way." formTitle="Who's here?">
      <div className="welcome-choices">
        <Link href="/kids" className="p-button"><Icon name="smile" />I&apos;m a kid</Link>
        <Link href="/login" className="p-button p-button-soft"><Icon name="user" />I&apos;m a grown-up</Link>
        {/* A plain link: this page is inside the app, not on the website. */}
        <a href={OFFLINE_PRACTICE_URL} className="p-button p-button-soft"><Icon name="bolt" />Just practice</a>
      </div>
      <div className="p-note text-center">New here? <Link href="/signup" className="p-link">Create a family account</Link></div>
    </AuthLayout>
  );
}
