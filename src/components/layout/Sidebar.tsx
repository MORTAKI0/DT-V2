"use client";

import {
  FolderKanban,
  LayoutDashboard,
  Plus,
  TimerReset,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAddTaskModal } from "../tasks/AddTaskModalProvider";

export type AppShellUser = {
  displayName: string;
  email: string | null;
  initials: string;
};

type SidebarProps = Readonly<{
  user: AppShellUser;
}>;

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/today", label: "Today", icon: TimerReset },
  { href: "/week", label: "Week", icon: Waves },
  { href: "/projects", label: "Projects", icon: FolderKanban },
];

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { openAddTaskModal } = useAddTaskModal();

  return (
    <aside className="sidebar-theme fixed inset-y-0 left-0 z-30 hidden w-80 bg-[var(--sidebar-bg)] lg:flex lg:flex-col">
      <div className="flex h-full flex-col px-5 py-5 text-[var(--sidebar-text-primary)]">
        <div
          className="rounded-[18px] px-4 py-4"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/35">
                DoItTimer
              </p>
              <p className="mt-2.5 text-[15px] font-semibold leading-snug text-white">
                Focused work, one<br />session at a time.
              </p>
            </div>
            <div
              className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#4ade80]"
              style={{ background: "rgba(29,185,84,0.12)", border: "1px solid rgba(29,185,84,0.2)" }}
            >
              v2
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-[1.6] text-white/40">
            Plan, time, and close your work from a single calm surface.
          </p>
        </div>

        <div className="mt-6">
          <p className="px-2 text-[11px] font-mono uppercase tracking-[0.24em] text-[var(--sidebar-text-muted)]">
            Quick Capture
          </p>
          <button
            type="button"
            onClick={openAddTaskModal}
            className="mt-3 inline-flex w-full items-center justify-between rounded-full bg-[#1db954] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#169c45]"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New task
            </span>
            <span className="rounded-full bg-white/12 px-2 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-white">
              N
            </span>
          </button>
        </div>

        <div className="mt-6 flex flex-1 flex-col">
          <p className="px-2 text-[11px] font-mono uppercase tracking-[0.24em] text-[var(--sidebar-text-muted)]">
            Navigate
          </p>

          <nav className="mt-3 flex flex-col gap-2">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group rounded-full border px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? "border-[#1db954] bg-[#1db954] text-white"
                      : "border-transparent text-[var(--sidebar-text-muted)] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${
                        isActive
                          ? "border-white/15 bg-white/10 text-white"
                          : "border-[var(--sidebar-border)] bg-[var(--sidebar-surface)] text-[var(--sidebar-text-muted)] group-hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

        </div>

        <div className="mt-6 rounded-[18px] border border-[var(--sidebar-border)] bg-[var(--sidebar-surface)] px-4 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1db954] font-mono text-sm font-medium text-white">
              {user.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--sidebar-text-primary)]">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-[var(--sidebar-text-muted)]">
                {user.email ?? "Signed in"}
              </p>
            </div>
          </div>
          <form action="/auth/sign-out" method="post" className="mt-4">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-full border border-[var(--sidebar-border)] px-4 py-2 text-sm text-[var(--sidebar-text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
