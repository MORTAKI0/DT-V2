import TaskSurfaceState from "@/src/components/tasks/TaskSurfaceState";

export default function WeekLoading() {
  return (
    <TaskSurfaceState
      description="Loading this week’s day lanes, summaries, and shared task actions."
      eyebrow="Week"
      title="Preparing the weekly grid"
      variant="loading"
    />
  );
}
