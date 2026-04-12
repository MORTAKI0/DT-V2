"use client";

import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";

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
      className={`rounded-[12px] border px-5 py-5 shadow-none transition-colors ${
        isOver
          ? "border-[rgba(29,185,84,0.4)] bg-[rgba(29,185,84,0.07)]"
          : "border-[rgba(0,0,0,0.08)] bg-[#efefef]"
      }`}
    >
      <div className="sticky top-0 z-10 -mx-5 -mt-5 border-b border-[#d1d5db] bg-[#f0f0f0]/95 px-5 py-4 backdrop-blur-sm">
        <div className="mt-2 flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-text-muted">
              Backlog
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <span className="rounded-full bg-[#e5e7eb] px-3 py-1 text-xs text-[#374151]">
              {tasks.length} tasks
            </span>
            <span className="rounded-full border border-[#e5e7eb] bg-white px-3 py-1 text-xs text-text-secondary">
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
          <div className="rounded-[8px] border-[1.5px] border-dashed border-[#d1d5db] bg-white px-4 py-5 text-center">
            <Plus className="mx-auto h-5 w-5 text-text-muted" />
            <p className="mt-3 text-sm font-medium text-text-primary">Add task</p>
            <p className="mt-1 text-[0.8rem] text-text-muted">
              Drop a task here to unschedule it without losing visibility.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
