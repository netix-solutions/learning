import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { AuthLayout } from "@/components/AuthLayout";
import { ParentSignupForm } from "@/components/forms/ParentSignupForm";
import { kidsFrom, TRIAL_DAYS } from "@/lib/billing";
import { isNativeRequest } from "@/lib/native-request";
import { isBillingOn } from "@/lib/settings";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up — SunSharp",
  description:
    "Create your family account and give your Pre-K to 5th grade kids fun math, reading, and science practice.",
  alternates: { canonical: "/signup" },
};

/** Links can fill in the form: /signup?kids=3, and /signup?code=ABC for a code to hand out. */
export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { profile } = await getSessionProfile();
  const { kids, code } = await searchParams;
  const codeText = typeof code === "string" ? code.slice(0, 60) : "";
  // Someone already signed in who follows a code link uses it on their billing page.
  if (profile) redirect(profile.role !== "parent" ? "/home" : codeText ? `/parent/billing?code=${encodeURIComponent(codeText)}` : "/parent");

  const paid = !(await isNativeRequest()) && (await isBillingOn());
  return (
    <AuthLayout
      title="A brighter place to learn."
      intro="Set up your family, choose a grade, and let curiosity take it from there."
      formTitle={paid && !codeText ? `Try it free for ${TRIAL_DAYS} days` : "Create your family account"}
      formHint="You’ll add your child’s login next."
      switchHref="/login"
      switchLabel="Have an account? Log in"
    >
      <ParentSignupForm plan={paid ? { kids: kidsFrom(kids ?? 1), code: codeText } : undefined} />
    </AuthLayout>
  );
}
