import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  AUTH_ENTRY_ROUTE,
  buildAuthPageHref,
  getPostAuthRedirect,
  isAuthPagePath,
  isProtectedAppPath,
} from "./src/lib/auth";
import type { Database } from "./src/lib/supabase/types";

function applySupabaseCookies(
  response: NextResponse,
  cookiesToSet: ReturnType<NextResponse["cookies"]["getAll"]>,
) {
  cookiesToSet.forEach(({ name, value, ...options }) => {
    response.cookies.set(name, value, options);
  });
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          response = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtectedPath = isProtectedAppPath(pathname);
  const isAuthPath = isAuthPagePath(pathname);

  if (!user && isProtectedPath) {
    const redirectResponse = NextResponse.redirect(
      new URL(
        buildAuthPageHref(
          AUTH_ENTRY_ROUTE,
          `${request.nextUrl.pathname}${request.nextUrl.search}`,
        ),
        request.url,
      ),
    );

    applySupabaseCookies(redirectResponse, response.cookies.getAll());
    return redirectResponse;
  }

  if (user && isAuthPath) {
    const redirectResponse = NextResponse.redirect(
      new URL(
        getPostAuthRedirect(request.nextUrl.searchParams.get("next")),
        request.url,
      ),
    );

    applySupabaseCookies(redirectResponse, response.cookies.getAll());
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/today/:path*",
    "/week/:path*",
    "/projects/:path*",
    "/tasks/:path*",
    "/auth/login",
    "/auth/signup",
    "/login",
  ],
};
