"use client";

import TaskRouteErrorState from "@/src/components/tasks/TaskRouteErrorState";

export default function ProjectsError() {
  return (
    <TaskRouteErrorState
      description="Projects could not load. Retry the refresh to recover backlog and project task groups."
      title="Projects hit a loading error"
    />
  );
}
