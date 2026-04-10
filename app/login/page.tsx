import { redirect } from "next/navigation";

import { AUTH_ENTRY_ROUTE, buildAuthPageHref, getSafeNextPath } from "../../src/lib/auth";

type LoginRedirectPageProps = {
  searchParams?: Promise<{
    next?: string | string[];
  }>;
};

export default async function LoginRedirectPage({
  searchParams,
}: LoginRedirectPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const nextParam = resolvedSearchParams?.next;
  const nextPath = getSafeNextPath(
    typeof nextParam === "string" ? nextParam : undefined,
  );

  redirect(buildAuthPageHref(AUTH_ENTRY_ROUTE, nextPath));
}
