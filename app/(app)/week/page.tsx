import Link from "next/link";
import { ArrowRight, CalendarRange, Grip, Target } from "lucide-react";

import OpenAddTaskButton from "@/src/components/tasks/OpenAddTaskButton";
import WeekTaskCard from "@/src/components/week/WeekTaskCard";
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
    weekRangeLabel,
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

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_20rem]">
        <div className="rounded-card border border-border bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
          <div className="flex flex-col gap-3 border-b border-border px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
                Weekly Grid
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                Monday through Sunday planning lanes
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-text-secondary">
              Today is pinned with an accent state, and every column preserves
              space for future drop interactions.
            </p>
          </div>

          <div className="overflow-x-auto px-4 py-4 sm:px-6">
            <div className="grid min-w-[78rem] grid-cols-7 gap-3">
              {days.map((day) => {
                const isToday = day.isToday;

                return (
                  <article
                    key={day.dateKey}
                    className={`flex min-h-[34rem] flex-col rounded-card border ${
                      isToday
                        ? "border-accent/40 bg-accent/[0.08] shadow-[0_24px_60px_rgba(34,197,94,0.12)]"
                        : "border-border bg-background/40"
                    }`}
                  >
                    <header
                      className={`border-b px-4 py-4 ${
                        isToday ? "border-accent/25" : "border-border"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p
                            className={`text-[11px] font-mono uppercase tracking-[0.2em] ${
                              isToday ? "text-accent" : "text-text-muted"
                            }`}
                          >
                            {day.shortLabel}
                          </p>
                          <h3 className="mt-2 text-lg font-semibold text-text-primary">
                            {day.dayLabel}
                          </h3>
                        </div>
                        <div className="text-right">
                          <p
                            className={`text-3xl font-semibold tracking-tight ${
                              isToday ? "text-accent" : "text-text-primary"
                            }`}
                          >
                            {day.dayNumber}
                          </p>
                          {isToday ? (
                            <span className="mt-2 inline-flex rounded-pill border border-accent/20 bg-accent/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.18em] text-accent">
                              Today
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-pill border border-border bg-surface px-2.5 py-1 text-[11px] text-text-secondary">
                          {day.total} scheduled
                        </span>
                        <span className="rounded-pill border border-border bg-surface px-2.5 py-1 text-[11px] text-text-secondary">
                          {day.completed} done
                        </span>
                        <span className="rounded-pill border border-border bg-surface px-2.5 py-1 text-[11px] text-text-secondary">
                          {formatTotalMinutes(day.plannedMinutes)}
                        </span>
                      </div>
                    </header>

                    <div className="flex flex-1 flex-col gap-3 p-3">
                      {day.tasks.map((task) => (
                        <WeekTaskCard key={task.id} task={task} />
                      ))}

                      <div
                        className={`mt-auto rounded-card border border-dashed px-3 py-4 ${
                          isToday
                            ? "border-accent/20 bg-background/60"
                            : "border-border bg-background/50"
                        }`}
                      >
                        <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted">
                          Planning Space
                        </p>
                        <p className="mt-2 text-sm font-medium text-text-primary">
                          {day.total > 0
                            ? "Room for rearranging, stacking, and weekly goals."
                            : "Open capacity. This lane is ready for tasks, drops, or goals."}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-text-secondary">
                          {day.dateKey === todayDateKey
                            ? "Keep today explicit so execution decisions stay close to the timer flow."
                            : "This reserved shell keeps the week grid stable as interaction layers are added."}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-card border border-border bg-surface px-5 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
            <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
              Next Surface
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              Weekly planning rail
            </h2>
            <p className="mt-3 text-sm leading-7 text-text-secondary">
              The sidebar stays intentionally open for goal cards, weekly framing,
              and overflow management without changing the core grid.
            </p>
          </section>

          <section className="rounded-card border border-border bg-surface px-5 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
              Reserved Blocks
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <div className="rounded-card border border-dashed border-border bg-background/50 px-4 py-4">
                <p className="text-sm font-medium text-text-primary">Goal card slot</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  Ready for a weekly target, success metric, and completion pulse.
                </p>
              </div>
              <div className="rounded-card border border-dashed border-border bg-background/50 px-4 py-4">
                <p className="text-sm font-medium text-text-primary">Overflow queue slot</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  Keeps room for unscheduled tasks and drag targets outside the day columns.
                </p>
              </div>
            </div>
          </section>
        </aside>
      </section>
    </div>
  );
}
