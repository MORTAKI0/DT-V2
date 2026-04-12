"use client";

import {
  FolderKanban,
  LayoutDashboard,
  ListTodo,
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
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-80 border-r border-border bg-surface lg:flex lg:flex-col">
      <div className="flex h-full flex-col px-5 py-5">
        <div className="rounded-card border border-border bg-surface-elevated px-4 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.24em] text-text-muted">
                DoItTimer
              </p>
              <p className="mt-3 text-lg font-semibold text-text-primary">
                Focused work, one session at a time.
              </p>
            </div>
            <div className="rounded-pill border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-accent">
              v2
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            Plan, time, and close your work from a single calm control surface.
          </p>
        </div>

        <div className="mt-6">
          <p className="px-2 text-[11px] font-mono uppercase tracking-[0.24em] text-text-muted">
            Quick Capture
          </p>
          <button
            type="button"
            onClick={openAddTaskModal}
            className="mt-3 inline-flex w-full items-center justify-between rounded-pill bg-accent px-4 py-3 text-sm font-semibold text-background transition-colors hover:bg-accent-dark"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New task
            </span>
            <span className="rounded-pill bg-background/12 px-2 py-1 text-[11px] font-mono uppercase tracking-[0.18em]">
              N
            </span>
          </button>
        </div>

        <div className="mt-6 flex flex-1 flex-col">
          <p className="px-2 text-[11px] font-mono uppercase tracking-[0.24em] text-text-muted">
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
                  className={`group rounded-control border px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? "border-accent/40 bg-accent/12 text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                      : "border-transparent text-text-secondary hover:border-border hover:bg-surface-elevated hover:text-text-primary"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-pill border ${
                        isActive
                          ? "border-accent/30 bg-accent/10 text-accent"
                          : "border-border bg-surface text-text-muted group-hover:text-text-primary"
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

          <div className="mt-6 rounded-card border border-border bg-surface-elevated px-4 py-4 text-sm text-text-secondary">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface">
                <ListTodo className="h-4 w-4 text-text-muted" />
              </div>
              <div>
                <p className="font-medium text-text-primary">Task entry point</p>
                <p className="mt-1 leading-6">
                  The new-task button now opens the shared add-task modal and
                  the keyboard shortcut works from protected screens.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-card border border-border bg-surface-elevated px-4 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-pill bg-accent font-mono text-sm font-medium text-background">
              {user.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-text-secondary">
                {user.email ?? "Signed in"}
              </p>
            </div>
          </div>
          <form action="/auth/sign-out" method="post" className="mt-4">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-pill border border-border px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-background hover:text-text-primary"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
