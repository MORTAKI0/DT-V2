import { redirect } from "next/navigation";

import { AUTH_ENTRY_ROUTE, DEFAULT_AUTH_REDIRECT } from "../src/lib/auth";
import { createClient } from "../src/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? DEFAULT_AUTH_REDIRECT : AUTH_ENTRY_ROUTE);
}
