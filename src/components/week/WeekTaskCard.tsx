import { updateTaskStatus } from "@/src/actions/tasks";
import type { TaskListItem } from "@/src/lib/tasks";

import TaskStatusButton from "../tasks/TaskStatusButton";

type WeekTaskCardProps = Readonly<{
  task: TaskListItem;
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

export default function WeekTaskCard({ task }: WeekTaskCardProps) {
  const meta = [
    formatMinutes(task.estimate_mins, "Est."),
    formatMinutes(task.actual_mins, "Actual"),
  ].filter(Boolean);

  return (
    <article className="rounded-card border border-border bg-surface px-3 py-3 shadow-[0_16px_32px_rgba(0,0,0,0.2)]">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`rounded-pill border px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.18em] ${getStatusTone(task.status)}`}
        >
          {getStatusLabel(task.status)}
        </span>
        {task.status === "done" ? (
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted">
            Closed
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-sm font-semibold leading-6 text-text-primary">
        {task.title}
      </h3>

      {meta.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {meta.map((item) => (
            <span
              key={item}
              className="rounded-pill border border-border bg-background px-2.5 py-1 text-[11px] text-text-secondary"
            >
              {item}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {task.status === "todo" ? (
          <>
            <form action={updateTaskStatus}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="status" value="in_progress" />
              <TaskStatusButton tone="accent">Start</TaskStatusButton>
            </form>
            <form action={updateTaskStatus}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="status" value="done" />
              <TaskStatusButton>Done</TaskStatusButton>
            </form>
          </>
        ) : null}

        {task.status === "in_progress" ? (
          <>
            <form action={updateTaskStatus}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="status" value="todo" />
              <TaskStatusButton>Pause</TaskStatusButton>
            </form>
            <form action={updateTaskStatus}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="status" value="done" />
              <TaskStatusButton tone="accent">Done</TaskStatusButton>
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
    </article>
  );
}
