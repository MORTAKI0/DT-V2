import { redirect } from "next/navigation";

import AppShell, {
  type AppShellUser,
} from "../../src/components/layout/AppShell";
import type { TopBarActiveTimer } from "../../src/components/layout/TopBar";
import { AUTH_ENTRY_ROUTE } from "../../src/lib/auth";
import { createClient } from "../../src/lib/supabase/server";
import { getProjectOptions } from "../../src/lib/tasks";

function getDisplayName(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}) {
  const fullName = user.user_metadata?.full_name;
  if (typeof fullName === "string" && fullName.trim().length > 0) {
    return fullName.trim();
  }

  const name = user.user_metadata?.name;
  if (typeof name === "string" && name.trim().length > 0) {
    return name.trim();
  }

  if (user.email) {
    const localPart = user.email.split("@")[0]?.trim();
    if (localPart) {
      return localPart;
    }
  }

  return "Anonymous user";
}

function getInitials(label: string) {
  const parts = label
    .split(/[\s@._-]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(AUTH_ENTRY_ROUTE);
  }

  const displayName = getDisplayName(user);
  const shellUser: AppShellUser = {
    displayName,
    email: user.email ?? null,
    initials: getInitials(displayName),
  };

  const { data: activeTask } = await supabase
    .from("tasks")
    .select("title, actual_mins, timer_started_at")
    .eq("user_id", user.id)
    .not("timer_started_at", "is", null)
    .order("timer_started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const activeTimer: TopBarActiveTimer | null = activeTask?.timer_started_at
    ? {
        taskTitle: activeTask.title,
        actualMins: activeTask.actual_mins ?? 0,
        timerStartedAt: activeTask.timer_started_at,
      }
    : null;

  const availableProjects = await getProjectOptions();

  return (
    <AppShell
      availableProjects={availableProjects}
      user={shellUser}
      activeTimer={activeTimer}
    >
      {children}
    </AppShell>
  );
}
