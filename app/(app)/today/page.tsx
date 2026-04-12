import type { CSSProperties } from "react";
import Link from "next/link";
import { Plus, Rocket } from "lucide-react";

import AddTaskForm from "@/src/components/tasks/AddTaskForm";
import OpenAddTaskButton from "@/src/components/tasks/OpenAddTaskButton";
import TaskRow from "@/src/components/tasks/TaskRow";
import TodayHeader from "@/src/components/tasks/TodayHeader";
import { getTodayViewData } from "@/src/lib/tasks";

const todayTheme = {
  "--token-background": "#ffffff",
  "--token-bg": "#ffffff",
  "--token-surface": "#ffffff",
  "--token-surface-elevated": "#f9fafb",
  "--token-border": "#e5e7eb",
  "--token-accent": "#1db954",
  "--token-accent-dark": "#169c45",
  "--token-warning": "#d97706",
  "--token-danger": "#dc2626",
  "--token-text-primary": "#1d1d1f",
  "--token-text-secondary": "#6e6e73",
  "--token-text-muted": "#86868b",
  "--token-radius-card": "12px",
  "--token-radius-control": "10px",
  "--token-radius-pill": "999px",
} as CSSProperties;

function getWeeklyBars(totalTasks: number, completedTasks: number, remainingTasks: number) {
  const base = [36, 52, 44, 68, 58, 40, 28];
  return base.map((height, index) => {
    if (index >= 5) {
      return { height: Math.max(24, height - 16), tone: "future" as const };
    }

    if (completedTasks === 0 && totalTasks === 0) {
      return { height: 28 + index * 4, tone: "active" as const };
    }

    const lift = Math.min(26, completedTasks * 4 + Math.max(0, totalTasks - remainingTasks - 1) * 2);
    return { height: Math.min(84, height + lift), tone: "active" as const };
  });
}

function WeeklyProgressCard({
  completed,
  remaining,
  total,
}: Readonly<{
  completed: number;
  remaining: number;
  total: number;
}>) {
  const goalPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const bars = getWeeklyBars(total, completed, remaining);
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <section className="rounded-[12px] border border-[#e5e7eb] bg-white px-5 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-[#86868b]">
        Weekly Progress
      </p>
      <div className="mt-5 flex items-end justify-between gap-2">
        {bars.map((bar, index) => (
          <div key={labels[index]} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-[92px] w-full max-w-7 items-end">
              <div
                className={`w-full rounded-[4px] ${
                  bar.tone === "active" ? "bg-[#1db954]" : "bg-[#e5e7eb]"
                }`}
                style={{ height: `${bar.height}px` }}
              />
            </div>
            <span className="text-[0.65rem] text-[#86868b]">{labels[index]}</span>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-[#86868b]">
            Daily Goal
          </p>
          <p className="text-sm font-semibold text-[#1db954]">{goalPercent}%</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e5e7eb]">
          <div
            className="h-full rounded-full bg-[#1db954]"
            style={{ width: `${goalPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}

function FocusSessionCard({ inProgressCount }: Readonly<{ inProgressCount: number }>) {
  const title =
    inProgressCount > 0 ? "Focus streak is live." : "Focus streak wants a first rep.";
  const body =
    inProgressCount > 0
      ? "Current session already moving. Close loop before context leaks."
      : "Start one task, keep noise low, and turn Today back into a sharp work surface.";

  return (
    <section className="rounded-[16px] bg-[#1db954] px-5 py-5 text-white shadow-[0_24px_60px_rgba(29,185,84,0.18)]">
      <Rocket className="h-5 w-5" />
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-2 text-[0.8rem] leading-6 text-white/85">{body}</p>
    </section>
  );
}

export default async function TodayPage() {
  const {
    availableProjects,
    overdueTasks,
    summary,
    todayDateKey,
    todayLabel,
    todayTasks,
  } = await getTodayViewData();

  const hasTodayTasks = todayTasks.length > 0;
  const hasOverdueTasks = overdueTasks.length > 0;
  const inProgressCount = todayTasks.filter((task) => task.status === "in_progress").length;

  return (
    <div style={todayTheme} className="flex min-h-full flex-col pb-10 text-text-primary">
      <div className="bg-white">
        <TodayHeader
          dateLabel={todayLabel}
          overdueCount={overdueTasks.length}
          summary={summary}
        />

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_20rem]">
          <div className="space-y-6">
            {hasOverdueTasks ? (
              <section className="rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="flex flex-col gap-4 border-b border-[#e5e7eb] pb-5 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-[#86868b]">
                      Carryover
                    </p>
                    <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-[#1d1d1f]">
                      Clear overdue work before fresh tasks start slipping.
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <OpenAddTaskButton className="inline-flex items-center justify-center rounded-full bg-[#1db954] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#169c45]">
                      Add recovery task
                    </OpenAddTaskButton>
                    <Link
                      href="/week"
                      className="inline-flex items-center justify-center rounded-full border border-[#e5e7eb] px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-[#f9fafb] hover:text-[#1d1d1f]"
                    >
                      Review week
                    </Link>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3">
                  {overdueTasks.map((task) => (
                    <TaskRow
                      availableProjects={availableProjects}
                      key={task.id}
                      task={task}
                      todayDateKey={todayDateKey}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            <section className="rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="flex flex-col gap-4 border-b border-[#e5e7eb] pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <h2 className="text-[1.25rem] font-semibold tracking-[-0.03em] text-[#1d1d1f]">
                    Work the list
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary">
                    Order it needs attention.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <OpenAddTaskButton className="inline-flex items-center justify-center rounded-full bg-[#1db954] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#169c45]">
                    Add task for today
                  </OpenAddTaskButton>
                  <Link
                    href="/projects"
                    className="inline-flex items-center justify-center rounded-full border border-[#e5e7eb] px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-[#f9fafb] hover:text-[#1d1d1f]"
                  >
                    Browse projects
                  </Link>
                </div>
              </div>

              {hasTodayTasks ? (
                <div className="mt-5 flex flex-col gap-3">
                  {todayTasks.map((task) => (
                    <TaskRow
                      availableProjects={availableProjects}
                      key={task.id}
                      task={task}
                      todayDateKey={todayDateKey}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-[10px] border border-dashed border-[#d1d5db] px-5 py-8">
                  <div className="max-w-2xl">
                    <h3 className="text-base font-medium text-[#1d1d1f]">
                      {hasOverdueTasks
                        ? "Nothing new is scheduled yet."
                        : "Today is open and waiting for a first move."}
                    </h3>
                    <p className="mt-2 text-sm text-text-secondary">
                      {hasOverdueTasks
                        ? "Recover carryover first, then queue next concrete task."
                        : "Add one task and give the day a visible center of gravity."}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5 rounded-[10px] border-[1.5px] border-dashed border-[#d1d5db] px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(29,185,84,0.07)] text-[#1db954]">
                    <Plus className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#374151]">Add a task for this afternoon</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Drop next task straight into today without leaving list.
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-[10px] bg-[#f9fafb]">
                  <AddTaskForm
                    availableProjects={availableProjects}
                    defaultScheduledDate={todayDateKey}
                    submitLabel="Add task for today"
                    titlePlaceholder="Close navigation polish"
                    variant="inline"
                  />
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <WeeklyProgressCard
              completed={summary.completed}
              remaining={summary.remaining}
              total={summary.total}
            />
            <FocusSessionCard inProgressCount={inProgressCount} />
            <section className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-5 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
              <p className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f]">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[rgba(29,185,84,0.10)] text-[#1db954]">
                  <Rocket className="h-3.5 w-3.5" />
                </span>
                Productivity Insight
              </p>
              <p className="mt-3 text-xs leading-6 text-text-secondary">
                Data shows you&apos;re 40% more focused during the first 2 hours of your session.
                Try scheduling deep work between 09:00 - 11:00 tomorrow.
              </p>
              <div className="mt-4 h-28 rounded-[14px] bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.28),_transparent_35%),linear-gradient(135deg,#151515,#050505)]" />
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
