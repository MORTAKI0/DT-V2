"use client";

import TaskSurfaceState from "./TaskSurfaceState";

type TaskRouteErrorStateProps = Readonly<{
  description: string;
  title: string;
}>;

export default function TaskRouteErrorState({
  description,
  title,
}: TaskRouteErrorStateProps) {
  return (
    <TaskSurfaceState
      description={description}
      eyebrow="Task Surface"
      title={title}
      variant="error"
    />
  );
}
