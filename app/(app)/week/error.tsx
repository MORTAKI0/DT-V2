"use client";

import TaskRouteErrorState from "@/src/components/tasks/TaskRouteErrorState";

export default function WeekError() {
  return (
    <TaskRouteErrorState
      description="The weekly planning grid could not load. Retry the refresh to recover day lanes and counts."
      title="Week hit a loading error"
    />
  );
}
