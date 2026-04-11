"use client";

import { useDroppable } from "@dnd-kit/core";

import type { TaskListItem } from "@/src/lib/tasks";
import { formatMinutesCompact } from "@/src/lib/tasks/utils";

import WeekDraggableTaskCard from "./WeekDraggableTaskCard";

type WeekUnscheduledPanelProps = Readonly<{
  tasks: TaskListItem[];
  todayDateKey: string;
  onNativeDropTask: (taskId: string) => void;
}>;

export default function WeekUnscheduledPanel({
  tasks,
  todayDateKey,
  onNativeDropTask,
}: WeekUnscheduledPanelProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: "backlog",
  });

  const plannedMinutes = tasks.reduce(
    (totalMinutes, task) => totalMinutes + (task.estimate_mins ?? 0),
    0,
  );

  return (
    <section
      data-testid="week-backlog-panel"
      ref={setNodeRef}
      onDragOver={(event) => {
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        const taskId =
          event.dataTransfer.getData("application/x-doittimer-task-id") ||
          event.dataTransfer.getData("text/plain");

        if (taskId) {
          onNativeDropTask(taskId);
        }
      }}
      className={`rounded-card border px-5 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-colors ${
        isOver
          ? "border-accent/45 bg-accent/[0.12]"
          : "border-border bg-surface"
      }`}
    >
      <div className="sticky top-0 z-10 -mx-5 -mt-5 border-b border-border bg-surface/95 px-5 py-4 backdrop-blur-sm">
        <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-accent">
          Drop Zone
        </p>
        <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
            Unscheduled
          </p>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-text-primary">
            Backlog lane
          </h3>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            Tasks without dates live here until pulled into a day lane.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary">
            {tasks.length} tasks
          </span>
          <span className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary">
            {formatMinutesCompact(plannedMinutes) ?? "0m"} planned
          </span>
        </div>
        </div>
      </div>

      <div className="mt-4 max-h-[34rem] space-y-3 overflow-y-auto pr-1">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <WeekDraggableTaskCard
              key={task.id}
              task={task}
              todayDateKey={todayDateKey}
            />
          ))
        ) : (
          <div className="rounded-card border border-dashed border-border bg-background/50 px-4 py-5">
            <p className="text-sm font-medium text-text-primary">Backlog is clear.</p>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Drop a task here to unschedule it without losing visibility.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
