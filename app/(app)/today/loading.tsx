import TaskSurfaceState from "@/src/components/tasks/TaskSurfaceState";

export default function TodayLoading() {
  return (
    <TaskSurfaceState
      description="Loading the current day, overdue carryover, and working-list state."
      eyebrow="Today"
      title="Preparing your task list"
      variant="loading"
    />
  );
}
