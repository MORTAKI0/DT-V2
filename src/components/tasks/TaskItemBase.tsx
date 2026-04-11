"use client";

import {
  deleteTask,
  scheduleTask,
  submitTaskUpdate,
  updateTaskStatus,
} from "@/src/actions/tasks";
import type { TaskListItem, TaskProjectOption } from "@/src/lib/tasks";
import {
  formatDurationLabel,
  formatMinutesCompact,
  getOverdueLabel,
  getScheduledDateLabel,
  getTaskStatusLabel,
  getTaskStatusTone,
} from "@/src/lib/tasks/utils";

import TaskStatusButton from "./TaskStatusButton";

type TaskItemBaseProps = Readonly<{
  availableProjects?: TaskProjectOption[];
  className?: string;
  dragHandle?: React.ReactNode;
  isDragging?: boolean;
  task: TaskListItem;
  todayDateKey: string;
  variant: "comfortable" | "compact";
}>;

function TaskMeta({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <span className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary">
      {children}
    </span>
  );
}

function StatusActions({ task }: Readonly<{ task: TaskListItem }>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {task.status === "todo" ? (
        <>
          <form action={updateTaskStatus}>
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="in_progress" />
            <TaskStatusButton tone="accent">Mark in progress</TaskStatusButton>
          </form>
          <form action={updateTaskStatus}>
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="done" />
            <TaskStatusButton>Mark done</TaskStatusButton>
          </form>
        </>
      ) : null}

      {task.status === "in_progress" ? (
        <>
          <form action={updateTaskStatus}>
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="todo" />
            <TaskStatusButton>Back to todo</TaskStatusButton>
          </form>
          <form action={updateTaskStatus}>
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="status" value="done" />
            <TaskStatusButton tone="accent">Mark done</TaskStatusButton>
          </form>
        </>
      ) : null}

      {task.status === "done" ? (
        <form action={updateTaskStatus}>
          <input type="hidden" name="taskId" value={task.id} />
          <input type="hidden" name="status" value="todo" />
          <TaskStatusButton>Reopen</TaskStatusButton>
        </form>
      ) : null}
    </div>
  );
}

function ManageTaskDetails({
  availableProjects,
  includeStatusActions = false,
  task,
}: Readonly<{
  availableProjects?: TaskProjectOption[];
  includeStatusActions?: boolean;
  task: TaskListItem;
}>) {
  return (
    <details className="group rounded-card border border-border bg-background/50">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-text-secondary transition-colors group-open:text-text-primary">
        Manage task
      </summary>

      <div className="grid gap-4 border-t border-border px-4 py-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {includeStatusActions ? (
          <div className="space-y-3 lg:col-span-2">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
              Status
            </p>
            <StatusActions task={task} />
          </div>
        ) : null}

        <form action={submitTaskUpdate} className="space-y-3">
          <input type="hidden" name="taskId" value={task.id} />
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
              Title
            </span>
            <input
              name="title"
              type="text"
              defaultValue={task.title}
              className="mt-2 w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                Estimate
              </span>
              <input
                name="estimate"
                type="text"
                defaultValue={formatMinutesCompact(task.estimate_mins) ?? ""}
                placeholder="1h 30m"
                className="mt-2 w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                Project
              </span>
              <select
                name="projectId"
                defaultValue={task.project_id ?? ""}
                className="mt-2 w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
              >
                <option value="">No project</option>
                {availableProjects?.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <TaskStatusButton pendingLabel="Updating task...">Update details</TaskStatusButton>
        </form>

        <div className="space-y-3">
          <form action={scheduleTask} className="space-y-3">
            <input type="hidden" name="taskId" value={task.id} />
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                Scheduled date
              </span>
              <input
                name="scheduledDate"
                type="date"
                defaultValue={task.scheduled_date ?? ""}
                className="mt-2 w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <TaskStatusButton pendingLabel="Scheduling...">Save schedule</TaskStatusButton>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            <form action={scheduleTask}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="scheduledDate" value="" />
              <TaskStatusButton pendingLabel="Unscheduling...">Move to backlog</TaskStatusButton>
            </form>

            <form action={deleteTask}>
              <input type="hidden" name="taskId" value={task.id} />
              <TaskStatusButton pendingLabel="Deleting..." tone="warning">
                Delete task
              </TaskStatusButton>
            </form>
          </div>
        </div>
      </div>
    </details>
  );
}

export default function TaskItemBase({
  availableProjects,
  className,
  dragHandle,
  isDragging = false,
  task,
  todayDateKey,
  variant,
}: TaskItemBaseProps) {
  const isCompact = variant === "compact";
  const scheduleLabel = task.scheduled_date
    ? getScheduledDateLabel(task.scheduled_date, todayDateKey)
    : "Backlog";
  const overdueLabel =
    task.scheduled_date && task.scheduled_date < todayDateKey && task.status !== "done"
      ? getOverdueLabel(task.scheduled_date, todayDateKey)
      : null;
  const meta = [
    scheduleLabel,
    formatDurationLabel(task.estimate_mins, "Est."),
    formatDurationLabel(task.actual_mins, "Actual"),
    task.project?.name ? `Project ${task.project.name}` : null,
  ].filter(Boolean);

  const renderInlineActions = !isCompact;

  return (
    <article
      className={
        `${isCompact
          ? "rounded-card border border-border bg-surface px-3 py-3 shadow-[0_16px_32px_rgba(0,0,0,0.2)]"
          : "rounded-card border border-border bg-surface px-4 py-4 shadow-[0_16px_40px_rgba(0,0,0,0.16)]"} ${
          isDragging ? "opacity-70 ring-1 ring-accent/30" : ""
        } ${className ?? ""}`
      }
    >
      <div
        className={
          isCompact
            ? "flex flex-col gap-4"
            : "flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
        }
      >
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {dragHandle}
              <span
                className={`rounded-pill border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] ${getTaskStatusTone(task.status)}`}
              >
                {getTaskStatusLabel(task.status)}
              </span>
            </div>

            {overdueLabel ? (
              <span className="shrink-0 rounded-pill border border-warning/20 bg-warning/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em] text-warning">
                Overdue
              </span>
            ) : null}
          </div>

          <h3
            className={
              isCompact
                ? "mt-3 text-sm font-semibold leading-6 text-text-primary [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden break-words"
                : "mt-3 text-lg font-semibold tracking-tight text-text-primary break-words"
            }
          >
            {task.title}
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {meta.map((item) => (
              <TaskMeta key={item}>{item}</TaskMeta>
            ))}
          </div>
        </div>

        <div className={isCompact ? "flex flex-col gap-3" : "flex flex-col gap-3 lg:items-end"}>
          {renderInlineActions ? <StatusActions task={task} /> : null}
          <ManageTaskDetails
            availableProjects={availableProjects}
            includeStatusActions={!renderInlineActions}
            task={task}
          />
        </div>
      </div>
    </article>
  );
}
