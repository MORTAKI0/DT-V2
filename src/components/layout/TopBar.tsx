"use client";

import { useEffect, useState } from "react";
import type { AppShellUser } from "./Sidebar";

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
        className="flex min-w-[14rem] items-center gap-3 rounded-full border border-[#e5e7eb] bg-[#f9f9f9] px-4 py-2.5"
        title="Global timer status"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#86868b]" />
        <div className="min-w-0">
          <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-[#86868b]">
            Global Timer
          </p>
          <p className="mt-1 text-sm text-[#6e6e73]">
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
      className="flex min-w-[14rem] items-center gap-3 rounded-full border px-4 py-2.5 shadow-none"
      style={{ borderColor: "rgba(29,185,84,0.2)", background: "rgba(29,185,84,0.07)" }}
      title={`Running timer for ${activeTimer.taskTitle}`}
    >
      <span className="h-2.5 w-2.5 rounded-full bg-[#169c45]" />
      <div className="min-w-0">
        <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-[#169c45]">
          Global Timer
        </p>
        <div className="mt-1 flex items-baseline gap-3">
          <p className="text-lg font-semibold tracking-[0.02em] text-[#169c45]">
            {formatElapsedTime(elapsedMs)}
          </p>
          <p className="truncate text-sm text-[#169c45]">
            {activeTimer.taskTitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function TopBar({ user, activeTimer }: TopBarProps) {
  return (
    <header
      className="fixed top-0 right-0 left-0 z-20 lg:left-80"
      style={{
        background: "rgba(250, 250, 250, 0.78)",
        backdropFilter: "blur(24px) saturate(180%)",
        WebkitBackdropFilter: "blur(24px) saturate(180%)",
        borderBottom: "0.5px solid rgba(0, 0, 0, 0.08)",
      }}
    >
      <div className="mx-auto flex h-[60px] w-full max-w-[84rem] items-center gap-4 px-4 sm:px-6 lg:px-10">
        <div className="min-w-0 flex-1">
          <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-[#86868b]">
            Active Session
          </p>
        </div>

        <div className="hidden flex-1 justify-center lg:flex">
          <TimerStatus activeTimer={activeTimer} />
        </div>

        <div className="flex items-center gap-3">
          <div className="lg:hidden">
            <TimerStatus activeTimer={activeTimer} />
          </div>
          <div className="hidden items-center gap-4 text-[#6e6e73] md:flex">
            <button type="button" aria-label="Search" className="transition-colors hover:text-[#1d1d1f]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="6" />
                <path d="m20 20-4.2-4.2" />
              </svg>
            </button>
            <button type="button" aria-label="Notifications" className="relative transition-colors hover:text-[#1d1d1f]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                <path d="M15 17h5l-1.4-1.4a2 2 0 0 1-.6-1.4V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
                <path d="M10 17a2 2 0 0 0 4 0" />
              </svg>
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-[#1db954]" />
            </button>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-[#e5e7eb] bg-[#f9f9f9] px-2 py-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1db954] font-mono text-sm font-medium text-white">
              {user.initials}
            </div>
            <div className="hidden min-w-0 pr-2 sm:block">
              <p className="truncate text-sm font-medium text-[#1d1d1f]">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-[#6e6e73]">
                {user.email ?? "Signed in"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
