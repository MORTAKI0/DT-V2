import "server-only";

import { createClient } from "./supabase/server";
import type { Tables } from "./supabase/types";
import type { ProjectListItem } from "./projects-shared";

export type ProjectsWorkspaceData = {
  projects: ProjectListItem[];
  activeProjectCount: number;
  empty: boolean;
};

type ProjectTaskAggregateRow = Pick<
  Tables<"tasks">,
  "project_id" | "status" | "scheduled_date" | "estimate_mins"
>;

async function getCurrentUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    supabase,
    userId: user?.id ?? null,
  };
}

export async function getProjectsWorkspaceData(): Promise<ProjectsWorkspaceData> {
  const { supabase, userId } = await getCurrentUserId();

  if (!userId) {
    return {
      projects: [],
      activeProjectCount: 0,
      empty: true,
    };
  }

  const [projectsResult, taskAggregatesResult] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, description, color, created_at")
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("tasks")
      .select("project_id, status, scheduled_date, estimate_mins")
      .eq("user_id", userId)
      .not("project_id", "is", null),
  ]);

  if (projectsResult.error) {
    throw new Error(`Could not load projects: ${projectsResult.error.message}`);
  }

  if (taskAggregatesResult.error) {
    throw new Error(`Could not load project task totals: ${taskAggregatesResult.error.message}`);
  }

  const tasks = (taskAggregatesResult.data ?? []) as ProjectTaskAggregateRow[];
  const aggregates = new Map<
    string,
    Omit<ProjectListItem, "id" | "name" | "description" | "color" | "created_at">
  >();

  for (const task of tasks) {
    if (!task.project_id) {
      continue;
    }

    const current = aggregates.get(task.project_id) ?? {
      totalTasks: 0,
      completedTasks: 0,
      scheduledTasks: 0,
      backlogTasks: 0,
      plannedMinutes: 0,
    };

    current.totalTasks += 1;
    current.completedTasks += task.status === "done" ? 1 : 0;
    current.scheduledTasks += task.scheduled_date ? 1 : 0;
    current.backlogTasks += task.scheduled_date ? 0 : 1;
    current.plannedMinutes += task.estimate_mins ?? 0;

    aggregates.set(task.project_id, current);
  }

  const projects = (projectsResult.data ?? []).map((project) => {
    const aggregate = aggregates.get(project.id) ?? {
      totalTasks: 0,
      completedTasks: 0,
      scheduledTasks: 0,
      backlogTasks: 0,
      plannedMinutes: 0,
    };

    return {
      ...project,
      ...aggregate,
    };
  });

  return {
    projects,
    activeProjectCount: projects.length,
    empty: projects.length === 0,
  };
}
