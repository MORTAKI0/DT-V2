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
        <span className="h-2.5 w-2.5 rounded-full bg-[#9ca3af]" />
        <div className="min-w-0">
          <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-[#9ca3af]">
            Global Timer
          </p>
          <p className="mt-1 text-sm text-[#6b7280]">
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
  return (
    <header className="fixed top-0 right-0 left-0 z-20 border-b border-[#e5e7eb] bg-white lg:left-80">
      <div className="mx-auto flex h-20 w-full max-w-[84rem] items-center gap-4 px-4 sm:px-6 lg:px-10">
        <div className="min-w-0 flex-1">
          <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-[#9ca3af]">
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
          <div className="hidden items-center gap-4 text-[#6b7280] md:flex">
            <button type="button" aria-label="Search" className="transition-colors hover:text-[#111111]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="6" />
                <path d="m20 20-4.2-4.2" />
              </svg>
            </button>
            <button type="button" aria-label="Notifications" className="relative transition-colors hover:text-[#111111]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
                <path d="M15 17h5l-1.4-1.4a2 2 0 0 1-.6-1.4V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
                <path d="M10 17a2 2 0 0 0 4 0" />
              </svg>
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-[#22c55e]" />
            </button>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-[#e5e7eb] bg-[#f9f9f9] px-2 py-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#22c55e] font-mono text-sm font-medium text-white">
              {user.initials}
            </div>
            <div className="hidden min-w-0 pr-2 sm:block">
              <p className="truncate text-sm font-medium text-[#111111]">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-[#6b7280]">
                {user.email ?? "Signed in"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
