export const AUTH_ENTRY_ROUTE = "/auth/login";
export const DEFAULT_AUTH_REDIRECT = "/dashboard";

export const PROTECTED_APP_PATH_PREFIXES = [
  "/dashboard",
  "/today",
  "/week",
  "/projects",
  "/tasks",
] as const;

export const AUTH_PAGE_PATH_PREFIXES = [
  AUTH_ENTRY_ROUTE,
  "/auth/signup",
  "/login",
] as const;

function matchesRoutePrefix(pathname: string, prefixes: readonly string[]) {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isProtectedAppPath(pathname: string) {
  return matchesRoutePrefix(pathname, PROTECTED_APP_PATH_PREFIXES);
}

export function isAuthPagePath(pathname: string) {
  return matchesRoutePrefix(pathname, AUTH_PAGE_PATH_PREFIXES);
}

export function getSafeNextPath(next: string | null | undefined) {
  if (!next) {
    return null;
  }

  if (!next.startsWith("/") || next.startsWith("//")) {
    return null;
  }

  return next;
}

export function buildAuthPageHref(pathname: string, next: string | null | undefined) {
  const nextPath = getSafeNextPath(next);

  if (!nextPath) {
    return pathname;
  }

  const searchParams = new URLSearchParams({ next: nextPath });
  return `${pathname}?${searchParams.toString()}`;
}

export function getPostAuthRedirect(next: string | null | undefined) {
  const nextPath = getSafeNextPath(next);

  if (!nextPath || isAuthPagePath(nextPath)) {
    return DEFAULT_AUTH_REDIRECT;
  }

  return nextPath;
}
