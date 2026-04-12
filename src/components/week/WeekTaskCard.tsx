"use client";

import type { TaskListItem } from "@/src/lib/tasks";
import { GripVertical } from "lucide-react";

import TaskItemBase from "../tasks/TaskItemBase";

type WeekTaskCardProps = Readonly<{
  isDragging?: boolean;
  task: TaskListItem;
  todayDateKey: string;
}>;

export default function WeekTaskCard({
  isDragging = false,
  task,
  todayDateKey,
}: WeekTaskCardProps) {
  const dragHandle = (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Drag task ${task.title}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-background text-[#d1d5db] transition-colors hover:text-text-primary"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.setData("application/x-doittimer-task-id", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
    >
      <GripVertical className="h-4 w-4" />
    </div>
  );

  return (
    <TaskItemBase
      className="group"
      dragHandle={dragHandle}
      isDragging={isDragging}
      task={task}
      todayDateKey={todayDateKey}
      variant="compact"
    />
  );
}
