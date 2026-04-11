import Link from "next/link";
import { ArrowRight, CalendarRange, Grip, Target } from "lucide-react";

import OpenAddTaskButton from "@/src/components/tasks/OpenAddTaskButton";
import WeekBoard from "@/src/components/week/WeekBoard";
import { getWeekViewData } from "@/src/lib/tasks";

function formatTotalMinutes(totalMinutes: number) {
  if (totalMinutes <= 0) {
    return "No estimate";
  }

  if (totalMinutes < 60) {
    return `${totalMinutes}m planned`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (minutes === 0) {
    return `${hours}h planned`;
  }

  return `${hours}h ${minutes}m planned`;
}

export default async function WeekPage() {
  const {
    completedTaskCount,
    days,
    plannedMinutes,
    scheduledTaskCount,
    todayDateKey,
    unscheduledPlannedMinutes,
    unscheduledTaskCount,
    unscheduledTasks,
    weeklyGoal,
    weekEndDateKey,
    weekRangeLabel,
    weekStartDateKey,
  } = await getWeekViewData();

  const completionRate =
    scheduledTaskCount === 0
      ? 0
      : Math.round((completedTaskCount / scheduledTaskCount) * 100);

  return (
    <div className="flex min-h-full flex-col gap-6 pb-10">
      <section className="relative overflow-hidden rounded-card border border-border bg-surface px-6 py-6 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative flex flex-col gap-8">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-mono uppercase tracking-[0.24em] text-accent">
                Active Week
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
                {weekRangeLabel}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-text-secondary">
                A seven-day planning shell with dedicated lanes for each day,
                clear focus on today, and enough structure to absorb drag-and-drop,
                goals, and weekly review surfaces next.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <OpenAddTaskButton className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-dark">
                Add scheduled task
              </OpenAddTaskButton>
              <Link
                href="/today"
                className="inline-flex items-center justify-center gap-2 rounded-pill border border-border px-4 py-3 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
              >
                Open Today
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <article className="rounded-card border border-border bg-background/60 px-4 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-pill border border-accent/20 bg-accent/10 text-accent">
                  <CalendarRange className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
                    Scheduled
                  </p>
                  <p className="mt-1 text-xl font-semibold text-text-primary">
                    {scheduledTaskCount} tasks
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                Every task with a `scheduled_date` in the active week is loaded
                into its matching day lane.
              </p>
            </article>

            <article className="rounded-card border border-border bg-background/60 px-4 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-text-secondary">
                  <Target className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
                    Completion
                  </p>
                  <p className="mt-1 text-xl font-semibold text-text-primary">
                    {completionRate}% closed
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                Completed work remains visible in-lane, so the weekly scan keeps
                both momentum and proof of progress.
              </p>
            </article>

            <article className="rounded-card border border-border bg-background/60 px-4 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-text-secondary">
                  <Grip className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
                    Planning Shell
                  </p>
                  <p className="mt-1 text-xl font-semibold text-text-primary">
                    {formatTotalMinutes(plannedMinutes)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                The grid keeps explicit empty capacity so later drag-and-drop and
                goal surfaces can land without reworking the layout.
              </p>
            </article>
          </div>
        </div>
      </section>

      <WeekBoard weekData={{
        completedTaskCount,
        days,
        plannedMinutes,
        scheduledTaskCount,
        todayDateKey,
        weekRangeLabel,
        weekStartDateKey,
        weekEndDateKey,
        unscheduledTasks,
        unscheduledTaskCount,
        unscheduledPlannedMinutes,
        weeklyGoal,
      }} />
    </div>
  );
}
