"use client";

import type { TaskListItem } from "@/src/lib/tasks";
import { GripVertical } from "lucide-react";
import type { DraggableAttributes } from "@dnd-kit/core";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";

import TaskItemBase from "../tasks/TaskItemBase";

type WeekTaskCardProps = Readonly<{
  dragAttributes?: DraggableAttributes;
  dragListeners?: SyntheticListenerMap;
  isDragging?: boolean;
  task: TaskListItem;
  todayDateKey: string;
}>;

export default function WeekTaskCard({
  dragAttributes: _dragAttributes,
  dragListeners: _dragListeners,
  isDragging = false,
  task,
  todayDateKey,
}: WeekTaskCardProps) {
  const dragHandle = (
    <button
      type="button"
      aria-label={`Drag task ${task.title}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-background text-text-secondary transition-colors hover:text-text-primary"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.setData("application/x-doittimer-task-id", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
    >
      <GripVertical className="h-4 w-4" />
    </button>
  );

  return (
    <TaskItemBase
      dragHandle={dragHandle}
      isDragging={isDragging}
      task={task}
      todayDateKey={todayDateKey}
      variant="compact"
    />
  );
}
