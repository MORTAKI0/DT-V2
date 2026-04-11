import Link from "next/link";

import AddTaskForm from "@/src/components/tasks/AddTaskForm";
import OpenAddTaskButton from "@/src/components/tasks/OpenAddTaskButton";
import TaskRow from "@/src/components/tasks/TaskRow";
import TodayHeader from "@/src/components/tasks/TodayHeader";
import { getTodayViewData } from "@/src/lib/tasks";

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

  return (
    <div className="flex min-h-full flex-col gap-6 pb-10">
      <TodayHeader
        dateLabel={todayLabel}
        overdueCount={overdueTasks.length}
        summary={summary}
      />

      {hasOverdueTasks ? (
        <section className="rounded-card border border-warning/20 bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
          <div className="flex flex-col gap-4 border-b border-warning/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-mono uppercase tracking-[0.24em] text-warning">
                Overdue
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                Clear the carryover before it starts driving the day.
              </h2>
              <p className="mt-3 text-sm leading-7 text-text-secondary">
                These tasks were scheduled before today and are still open. Close them, move them forward, or plan around them before the queue gets noisy.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <OpenAddTaskButton className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-dark">
                Add recovery task
              </OpenAddTaskButton>
              <Link
                href="/week"
                className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-3 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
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

      <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
        <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
              Planned Today
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              {hasTodayTasks
                ? "Work the list in the order it needs attention."
                : "No tasks are scheduled for today yet."}
            </h2>
            <p className="mt-3 text-sm leading-7 text-text-secondary">
              {hasTodayTasks
                ? "In-progress work sits first, queued tasks follow, and completed items stay visible without overwhelming the scan."
                : hasOverdueTasks
                  ? "You are not blocked, but today has no explicit plan yet. Recover the carryover or queue the next concrete step."
                  : "Start small. Queue the first task you want to close and let Today become the working list instead of an empty promise."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <OpenAddTaskButton className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-dark">
              Add task for today
            </OpenAddTaskButton>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-3 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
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
          <div className="mt-5 rounded-card border border-dashed border-border bg-background/50 px-5 py-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
                Empty State
              </p>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-text-primary">
                {hasOverdueTasks
                  ? "Nothing new is scheduled today."
                  : "Today is open and waiting for a plan."}
              </h3>
              <p className="mt-3 text-sm leading-7 text-text-secondary">
                {hasOverdueTasks
                  ? "Use the overdue list to recover first, then add the next focused task so the rest of the day has a clean target."
                  : "Capture the next task, or step back into Week and Projects if you need to decide what deserves the slot."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <OpenAddTaskButton className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-dark">
                  Open add-task modal
                </OpenAddTaskButton>
                <Link
                  href="/week"
                  className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-3 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
                >
                  Review week
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 border-t border-border pt-5">
          <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
            Quick Add
          </p>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-text-primary">
            Capture the next task without leaving Today.
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
            New tasks can land directly in today&apos;s working list, or be routed into
            backlog and projects with the same shared create flow.
          </p>
          <div className="mt-5 rounded-card border border-border bg-background/50">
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
  );
}
