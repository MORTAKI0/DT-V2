"use client";

import { useEffect, useState } from "react";
import type { AppShellUser } from "./Sidebar";
import { usePathname } from "next/navigation";

const titleByRoute: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/today": "Today",
  "/week": "Week",
  "/projects": "Projects",
  "/tasks/new": "New Task",
};

function getRouteTitle(pathname: string) {
  for (const [route, title] of Object.entries(titleByRoute)) {
    if (pathname === route || pathname.startsWith(`${route}/`)) {
      return title;
    }
  }

  return "Workspace";
}

export type TopBarActiveTimer = {
  taskTitle: string;
  actualMins: number;
  timerStartedAt: string;
};

type TopBarProps = Readonly<{
  user: AppShellUser;
  activeTimer: TopBarActiveTimer | null;
}>;

function formatElapsedTime(elapsedMs: number) {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return [hours, minutes, seconds]
      .map((value) => value.toString().padStart(2, "0"))
      .join(":");
  }

  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

function TimerStatus({ activeTimer }: Readonly<{ activeTimer: TopBarActiveTimer | null }>) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!activeTimer) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeTimer]);

  if (!activeTimer) {
    return (
      <div
        className="flex min-w-[14rem] items-center gap-3 rounded-full border border-border bg-surface px-4 py-2.5 shadow-none"
        title="Global timer status"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-text-muted" />
        <div className="min-w-0">
          <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-text-muted">
            Global Timer
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            No timer running
          </p>
        </div>
      </div>
    );
  }

  const elapsedMs =
    now - new Date(activeTimer.timerStartedAt).getTime() + activeTimer.actualMins * 60_000;

  return (
    <div
      className="flex min-w-[14rem] items-center gap-3 rounded-full border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-2.5 shadow-none"
      title={`Running timer for ${activeTimer.taskTitle}`}
    >
      <span className="h-2.5 w-2.5 rounded-full bg-[#16a34a]" />
      <div className="min-w-0">
        <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-[#16a34a]">
          Global Timer
        </p>
        <div className="mt-1 flex items-baseline gap-3">
          <p className="text-lg font-semibold tracking-[0.02em] text-[#16a34a]">
            {formatElapsedTime(elapsedMs)}
          </p>
          <p className="truncate text-sm text-[#16a34a]">
            {activeTimer.taskTitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function TopBar({ user, activeTimer }: TopBarProps) {
  const pathname = usePathname();
  const title = getRouteTitle(pathname);
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  return (
    <header className="fixed top-0 right-0 left-0 z-20 border-b border-border bg-background/96 backdrop-blur-xl lg:left-80">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-text-muted">
            Current Screen
          </p>
          <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight text-text-primary">
            {title}
          </h1>
          <span
            className={`mt-2 block h-0.5 rounded-full bg-accent transition-all ${isDashboard ? "w-24" : "w-0"}`}
          />
        </div>

        <div className="hidden flex-1 justify-center lg:flex">
          <TimerStatus activeTimer={activeTimer} />
        </div>

        <div className="flex items-center gap-3">
          <div className="lg:hidden">
            <TimerStatus activeTimer={activeTimer} />
          </div>
          <div className="flex items-center gap-3 rounded-pill border border-border bg-surface px-2 py-2 shadow-[0_18px_40px_rgba(0,0,0,0.16)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-pill bg-accent font-mono text-sm font-medium text-background">
              {user.initials}
            </div>
            <div className="hidden min-w-0 pr-2 sm:block">
              <p className="truncate text-sm font-medium text-text-primary">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-text-secondary">
                {user.email ?? "Signed in"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
