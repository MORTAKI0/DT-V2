import TaskSurfaceState from "@/src/components/tasks/TaskSurfaceState";

export default function ProjectsLoading() {
  return (
    <TaskSurfaceState
      description="Loading backlog, grouped project queues, and project task summaries."
      eyebrow="Projects"
      title="Preparing the project task surface"
      variant="loading"
    />
  );
}
