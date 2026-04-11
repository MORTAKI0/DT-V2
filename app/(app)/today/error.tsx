"use client";

import TaskRouteErrorState from "@/src/components/tasks/TaskRouteErrorState";

export default function TodayError() {
  return (
    <TaskRouteErrorState
      description="Today could not load. Retry the route refresh to recover the working list."
      title="Today hit a loading error"
    />
  );
}
