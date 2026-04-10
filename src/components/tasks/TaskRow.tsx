import { updateTaskStatus } from "@/src/actions/tasks";
import type { TaskListItem } from "@/src/lib/tasks";

import TaskStatusButton from "./TaskStatusButton";

type TaskRowProps = Readonly<{
  task: TaskListItem;
  variant: "today" | "overdue";
  todayDateKey: string;
}>;

function getStatusLabel(status: TaskListItem["status"]) {
  switch (status) {
    case "in_progress":
      return "In Progress";
    case "done":
      return "Done";
    default:
      return "To Do";
  }
}

function getStatusTone(status: TaskListItem["status"]) {
  switch (status) {
    case "in_progress":
      return "border-accent/20 bg-accent/10 text-accent";
    case "done":
      return "border-border bg-surface-elevated text-text-secondary";
    default:
      return "border-border bg-background text-text-secondary";
  }
}

function formatMinutes(minutes: number | null, label: string) {
  if (!minutes || minutes <= 0) {
    return null;
  }

  return `${label} ${minutes}m`;
}

function getOverdueLabel(
  scheduledDate: string | null,
  todayDateKey: string,
) {
  if (!scheduledDate) {
    return "Unscheduled carryover";
  }

  const scheduledTime = new Date(`${scheduledDate}T00:00:00`);
  const todayTime = new Date(`${todayDateKey}T00:00:00`);
  const diffMs = todayTime.getTime() - scheduledTime.getTime();
  const daysOverdue = Math.max(1, Math.round(diffMs / 86_400_000));

  return daysOverdue === 1
    ? "Overdue by 1 day"
    : `Overdue by ${daysOverdue} days`;
}

export default function TaskRow({
  task,
  variant,
  todayDateKey,
}: TaskRowProps) {
  const meta = [
    variant === "overdue"
      ? getOverdueLabel(task.scheduled_date, todayDateKey)
      : "Scheduled for today",
    formatMinutes(task.estimate_mins, "Est."),
    formatMinutes(task.actual_mins, "Actual"),
  ].filter(Boolean);

  return (
    <article className="rounded-card border border-border bg-surface px-4 py-4 shadow-[0_16px_40px_rgba(0,0,0,0.16)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-pill border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] ${getStatusTone(task.status)}`}
            >
              {getStatusLabel(task.status)}
            </span>
            {variant === "overdue" ? (
              <span className="rounded-pill border border-warning/20 bg-warning/10 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-warning">
                Overdue
              </span>
            ) : null}
          </div>

          <h3 className="mt-3 text-lg font-semibold tracking-tight text-text-primary">
            {task.title}
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {meta.map((item) => (
              <span
                key={item}
                className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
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
      </div>
    </article>
  );
}
