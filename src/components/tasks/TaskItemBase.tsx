"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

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
    <span className="rounded-full border border-[#e5e7eb] bg-[#f9f9f9] px-3 py-1 text-xs text-text-secondary">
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
      <summary className="cursor-pointer list-none px-4 py-3 text-[13px] font-medium text-[#6e6e73] transition-colors group-open:text-[#1d1d1f]">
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

function ManageTaskModal({
  availableProjects,
  isOpen,
  onClose,
  task,
  todayDateKey,
}: Readonly<{
  availableProjects?: TaskProjectOption[];
  isOpen: boolean;
  onClose: () => void;
  task: TaskListItem;
  todayDateKey: string;
}>) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const scheduledLabel = task.scheduled_date
    ? getScheduledDateLabel(task.scheduled_date, todayDateKey)
    : "Unscheduled";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-background/78 px-4 py-4 backdrop-blur-sm sm:items-center sm:justify-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Manage task: ${task.title}`}
        className="w-full max-w-4xl overflow-hidden rounded-card border border-border bg-surface shadow-[0_32px_90px_rgba(0,0,0,0.5)]"
      >
        <header className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
                Week Task Control
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
                {task.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border border-border bg-surface-elevated text-text-secondary transition-colors hover:text-text-primary"
              aria-label="Close manage task"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-pill border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] ${getTaskStatusTone(task.status)}`}
            >
              {getTaskStatusLabel(task.status)}
            </span>
            <TaskMeta>{scheduledLabel}</TaskMeta>
            <TaskMeta>{formatDurationLabel(task.estimate_mins, "Est.")}</TaskMeta>
            <TaskMeta>{formatDurationLabel(task.actual_mins, "Actual")}</TaskMeta>
            {task.project?.name ? <TaskMeta>Project {task.project.name}</TaskMeta> : null}
          </div>
        </header>

        <div className="grid max-h-[75vh] gap-4 overflow-y-auto px-5 py-5 sm:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] sm:px-6 sm:py-6">
          <div className="space-y-4">
            <section className="rounded-card border border-border bg-background/45 px-4 py-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                Status actions
              </p>
              <div className="mt-3">
                <StatusActions task={task} />
              </div>
            </section>

            <section className="rounded-card border border-border bg-background/45 px-4 py-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                Edit details
              </p>
              <form action={submitTaskUpdate} className="mt-3 space-y-3">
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
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-card border border-border bg-background/45 px-4 py-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                Scheduling
              </p>
              <form action={scheduleTask} className="mt-3 space-y-3">
                <input type="hidden" name="taskId" value={task.id} />
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                    Reschedule to day
                  </span>
                  <input
                    name="scheduledDate"
                    type="date"
                    defaultValue={task.scheduled_date ?? ""}
                    className="mt-2 w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  />
                </label>
                <TaskStatusButton pendingLabel="Scheduling...">Save schedule</TaskStatusButton>
              </form>

              <div className="mt-3">
                <form action={scheduleTask}>
                  <input type="hidden" name="taskId" value={task.id} />
                  <input type="hidden" name="scheduledDate" value="" />
                  <TaskStatusButton pendingLabel="Unscheduling...">Unschedule</TaskStatusButton>
                </form>
              </div>
            </section>

            <section className="rounded-card border border-danger/20 bg-danger/10 px-4 py-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-danger/80">
                Destructive
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <form action={deleteTask}>
                  <input type="hidden" name="taskId" value={task.id} />
                  <TaskStatusButton pendingLabel="Deleting..." tone="warning">
                    Delete task
                  </TaskStatusButton>
                </form>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
                >
                  Close
                </button>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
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
  const [isManageTaskModalOpen, setIsManageTaskModalOpen] = useState(false);
  const isCompact = variant === "compact";
  const isInProgress = task.status === "in_progress";
  const isDone = task.status === "done";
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

  const comfortableStatusClassName = isInProgress
    ? "border-[#1db954]/30 bg-[rgba(29,185,84,0.08)] text-[#169c45]"
    : isDone
      ? "border-black/[0.06] bg-black/[0.03] text-[#86868b]"
      : "border-black/[0.06] text-[#6e6e73]";

  const renderInlineActions = !isCompact;

  return (
    <article
      style={!isCompact ? { boxShadow: "var(--shadow-card)" } : undefined}
      className={
        `${isCompact
          ? "rounded-[8px] border border-[#e5e7eb] bg-white px-4 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
          : `rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-4 ${
              isInProgress
                ? "border-l-[3px] border-l-[#1db954] bg-[rgba(29,185,84,0.04)] pl-[13px]"
                : overdueLabel
                  ? "border-l-[3px] border-l-[#d97706] bg-[rgba(217,119,6,0.03)] pl-[13px]"
                  : ""
            }`} ${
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
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {overdueLabel ? (
                <span
                  className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#b45309]"
                  style={{ background: "#fff8ed", border: "1px solid rgba(180,83,9,0.2)" }}
                >
                  Overdue
                </span>
              ) : null}
              <span
                className={
                  isCompact
                    ? `rounded-full border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] ${getTaskStatusTone(task.status)}`
                    : `rounded-full border px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.08em] ${comfortableStatusClassName}`
                }
              >
                {getTaskStatusLabel(task.status)}
              </span>
            </div>
          </div>

          <h3
            className={
              isCompact
                ? `mt-3 text-sm font-medium leading-6 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden break-words ${
                    isDone ? "text-text-muted line-through" : "text-text-primary"
                  }`
                : `mt-3 text-[0.9375rem] font-medium leading-6 break-words ${
                    isDone ? "text-text-muted line-through" : "text-[#1d1d1f]"
                  }`
            }
          >
            {task.title}
          </h3>

          {isCompact ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {meta.map((item) => (
                <TaskMeta key={item}>{item}</TaskMeta>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-[0.75rem] text-text-muted">
              {meta.join(" • ")}
            </p>
          )}
        </div>

        <div className={isCompact ? "flex flex-col gap-3" : "flex flex-col gap-3 lg:items-end"}>
          {renderInlineActions ? <StatusActions task={task} /> : null}
          {isCompact ? (
            <>
              <button
                type="button"
                onClick={() => setIsManageTaskModalOpen(true)}
                className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
              >
                Manage task
              </button>
              <ManageTaskModal
                availableProjects={availableProjects}
                isOpen={isManageTaskModalOpen}
                onClose={() => setIsManageTaskModalOpen(false)}
                task={task}
                todayDateKey={todayDateKey}
              />
            </>
          ) : (
            <ManageTaskDetails
              availableProjects={availableProjects}
              includeStatusActions={!renderInlineActions}
              task={task}
            />
          )}
        </div>
      </div>
    </article>
  );
}
