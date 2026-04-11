"use client";

import { useDraggable } from "@dnd-kit/core";

import type { TaskListItem } from "@/src/lib/tasks";

import WeekTaskCard from "./WeekTaskCard";

type WeekDraggableTaskCardProps = Readonly<{
  task: TaskListItem;
  todayDateKey: string;
}>;

export default function WeekDraggableTaskCard({
  task,
  todayDateKey,
}: WeekDraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: {
      taskId: task.id,
    },
  });

  return (
    <div
      ref={setNodeRef}
      style={
        transform
          ? {
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
            }
          : undefined
      }
    >
      <WeekTaskCard
        dragAttributes={attributes}
        dragListeners={listeners}
        isDragging={isDragging}
        task={task}
        todayDateKey={todayDateKey}
      />
    </div>
  );
}
