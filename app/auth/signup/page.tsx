import { redirect } from "next/navigation";

import AuthForm from "../../../src/components/auth/AuthForm";
import { getPostAuthRedirect, getSafeNextPath } from "../../../src/lib/auth";
import { createClient } from "../../../src/lib/supabase/server";

type SignupPageProps = {
  searchParams?: Promise<{
    next?: string | string[];
  }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const nextParam = resolvedSearchParams?.next;
  const nextPath = getSafeNextPath(
    typeof nextParam === "string" ? nextParam : undefined,
  );

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(getPostAuthRedirect(nextPath));
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12 text-text-primary">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.12),transparent_28%),radial-gradient(circle_at_bottom,rgba(255,255,255,0.06),transparent_24%)]" />
      <section className="relative w-full max-w-md rounded-card border border-border bg-surface px-8 py-10 shadow-[0_32px_80px_rgba(0,0,0,0.32)]">
        <p className="text-xs font-mono uppercase tracking-[0.24em] text-text-muted">
          Authentication
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="mt-4 text-sm leading-7 text-text-secondary">
          Start a new DoItTimer workspace with email and password access.
        </p>

        <AuthForm mode="signup" nextPath={nextPath} />
      </section>
    </main>
  );
}
