import type { TaskListItem, TaskProjectOption } from "@/src/lib/tasks";

import TaskItemBase from "./TaskItemBase";

type TaskRowProps = Readonly<{
  availableProjects?: TaskProjectOption[];
  task: TaskListItem;
  todayDateKey: string;
}>;

export default function TaskRow({
  availableProjects,
  task,
  todayDateKey,
}: TaskRowProps) {
  return (
    <TaskItemBase
      availableProjects={availableProjects}
      task={task}
      todayDateKey={todayDateKey}
      variant="comfortable"
    />
  );
}
