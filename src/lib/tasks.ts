import "server-only";

import { createClient } from "./supabase/server";
import type { Tables } from "./supabase/types";
import {
  addDays,
  compareNullableDates,
  compareTasksByStatus,
  getStartOfWeek,
  getTodayDateKey,
  getTodayLabel,
  getWeekRangeLabel,
  type TaskStatus,
} from "./tasks/utils";

// This slice intentionally keeps task reads server-first. TanStack Query remains
// the longer-term client data layer, but is deferred until the shared task
// domain and mutation contracts are stable.

export type TaskProjectSummary = {
  id: string;
  name: string;
  color: string | null;
};

export type TaskListItem = Pick<
  Tables<"tasks">,
  | "id"
  | "title"
  | "status"
  | "scheduled_date"
  | "estimate_mins"
  | "actual_mins"
  | "timer_started_at"
  | "completed_at"
  | "created_at"
  | "project_id"
> & {
  project: TaskProjectSummary | null;
};

export type TodaySummary = {
  total: number;
  completed: number;
  remaining: number;
  percentComplete: number;
};

export type TaskProjectOption = TaskProjectSummary;

export type TodayViewData = {
  todayDateKey: string;
  todayLabel: string;
  todayTasks: TaskListItem[];
  overdueTasks: TaskListItem[];
  summary: TodaySummary;
  availableProjects: TaskProjectOption[];
};

export type WeekDayBucket = {
  dateKey: string;
  dayLabel: string;
  shortLabel: string;
  dayNumber: string;
  isToday: boolean;
  tasks: TaskListItem[];
  completed: number;
  total: number;
  plannedMinutes: number;
};

export type WeeklyGoalRecord = {
  id: Tables<"weekly_goals">["id"];
  weekStart: Tables<"weekly_goals">["week_start"];
  goalText: Tables<"weekly_goals">["goal_text"];
  createdAt: Tables<"weekly_goals">["created_at"];
};

export type WeekViewData = {
  todayDateKey: string;
  weekStartDateKey: string;
  weekEndDateKey: string;
  weekRangeLabel: string;
  scheduledTaskCount: number;
  completedTaskCount: number;
  plannedMinutes: number;
  days: WeekDayBucket[];
  unscheduledTasks: TaskListItem[];
  unscheduledTaskCount: number;
  unscheduledPlannedMinutes: number;
  weeklyGoal: WeeklyGoalRecord | null;
};

export type ProjectTaskGroup = {
  project: TaskProjectSummary;
  tasks: TaskListItem[];
  total: number;
  completed: number;
  plannedMinutes: number;
};

export type ProjectsBacklogViewData = {
  backlogTasks: TaskListItem[];
  backlogCount: number;
  groupedTaskCount: number;
  projectGroups: ProjectTaskGroup[];
  availableProjects: TaskProjectOption[];
};

export type CreateTaskInput = {
  title: string;
  scheduledDate: string | null;
  estimateMins: number | null;
  projectId: string | null;
};

export type UpdateTaskInput = {
  taskId: string;
  title: string;
  estimateMins: number | null;
  projectId: string | null;
};

export type ScheduleTaskInput = {
  taskId: string;
  scheduledDate: string | null;
};

export type DeleteTaskInput = {
  taskId: string;
};

const TASK_COLUMNS = [
  "id",
  "title",
  "status",
  "scheduled_date",
  "estimate_mins",
  "actual_mins",
  "timer_started_at",
  "completed_at",
  "created_at",
  "project_id",
  "project:projects(id, name, color)",
].join(", ");

type TaskQueryRow = Pick<
  Tables<"tasks">,
  | "id"
  | "title"
  | "status"
  | "scheduled_date"
  | "estimate_mins"
  | "actual_mins"
  | "timer_started_at"
  | "completed_at"
  | "created_at"
  | "project_id"
> & {
  project:
    | {
        id: string;
        name: string;
        color: string | null;
      }
    | null;
};

function normalizeTaskStatus(status: TaskStatus | null | undefined): TaskStatus {
  return status ?? "todo";
}

function toTaskListItem(task: TaskQueryRow): TaskListItem {
  return {
    id: task.id,
    title: task.title,
    status: task.status,
    scheduled_date: task.scheduled_date,
    estimate_mins: task.estimate_mins,
    actual_mins: task.actual_mins,
    timer_started_at: task.timer_started_at,
    completed_at: task.completed_at,
    created_at: task.created_at,
    project_id: task.project_id,
    project: task.project,
  };
}

function getOrderedTaskList(tasks: TaskQueryRow[], strategy: "today" | "overdue" | "week") {
  return [...tasks]
    .map(toTaskListItem)
    .sort((left, right) => compareTasks(left, right, strategy));
}

function compareTasks(
  left: TaskListItem,
  right: TaskListItem,
  strategy: "today" | "overdue" | "week",
) {
  const leftStatus = normalizeTaskStatus(left.status);
  const rightStatus = normalizeTaskStatus(right.status);
  const statusDifference = compareTasksByStatus(leftStatus, rightStatus);

  if (statusDifference !== 0) {
    return statusDifference;
  }

  if (strategy === "today" && leftStatus === "in_progress") {
    const activityDifference = compareNullableDates(
      left.timer_started_at,
      right.timer_started_at,
    );

    if (activityDifference !== 0) {
      return activityDifference;
    }
  }

  if (strategy !== "overdue" && leftStatus === "done") {
    const completionDifference = compareNullableDates(
      left.completed_at,
      right.completed_at,
    );

    if (completionDifference !== 0) {
      return completionDifference;
    }
  }

  if (strategy === "overdue") {
    const scheduledDifference = compareNullableDates(
      left.scheduled_date,
      right.scheduled_date,
    );

    if (scheduledDifference !== 0) {
      return scheduledDifference;
    }
  }

  const createdDifference = compareNullableDates(left.created_at, right.created_at);
  if (createdDifference !== 0) {
    return createdDifference;
  }

  return left.title.localeCompare(right.title);
}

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

async function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function readWithRetry<T>(
  operation: () => Promise<T>,
  options?: {
    attempts?: number;
    delayMs?: number;
  },
): Promise<T> {
  const attempts = options?.attempts ?? 3;
  const delayMs = options?.delayMs ?? 250;

  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await sleep(delayMs);
      }
    }
  }

  throw lastError;
}

async function listProjectOptionsByUser(userId: string): Promise<TaskProjectOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, color")
    .eq("user_id", userId)
    .is("archived_at", null)
    .order("name");

  if (error) {
    return [];
  }

  return data ?? [];
}

async function listTasksForDate(userId: string, dateKey: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", userId)
    .eq("scheduled_date", dateKey);

  if (error) {
    throw new Error(`Could not load tasks for ${dateKey}: ${error.message}`);
  }

  return (data ?? []) as unknown as TaskQueryRow[];
}

async function listTasksForDateRange(
  userId: string,
  startDateKey: string,
  endDateKey: string,
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", userId)
    .gte("scheduled_date", startDateKey)
    .lte("scheduled_date", endDateKey);

  if (error) {
    throw new Error(`Could not load week tasks: ${error.message}`);
  }

  return (data ?? []) as unknown as TaskQueryRow[];
}

async function listOverdueTasks(userId: string, todayDateKey: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", userId)
    .lt("scheduled_date", todayDateKey)
    .neq("status", "done");

  if (error) {
    throw new Error(`Could not load overdue tasks: ${error.message}`);
  }

  return (data ?? []) as unknown as TaskQueryRow[];
}

async function listBacklogTasks(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", userId)
    .is("scheduled_date", null)
    .neq("status", "done");

  if (error) {
    throw new Error(`Could not load backlog tasks: ${error.message}`);
  }

  return (data ?? []) as unknown as TaskQueryRow[];
}

async function listTasksGroupedByProject(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", userId)
    .not("project_id", "is", null)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Could not load project tasks: ${error.message}`);
  }

  return (data ?? []) as unknown as TaskQueryRow[];
}

async function listUnscheduledWeekTasks(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", userId)
    .is("scheduled_date", null)
    .neq("status", "done");

  if (error) {
    throw new Error(`Could not load unscheduled week tasks: ${error.message}`);
  }

  return (data ?? []) as unknown as TaskQueryRow[];
}

async function getWeeklyGoalByWeekStart(
  userId: string,
  weekStartDateKey: string,
): Promise<WeeklyGoalRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("weekly_goals")
    .select("id, week_start, goal_text, created_at")
    .eq("user_id", userId)
    .eq("week_start", weekStartDateKey)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) {
    throw new Error(`Could not load weekly goal: ${error.message}`);
  }

  const goal = data?.[0];

  if (!goal) {
    return null;
  }

  return {
    id: goal.id,
    weekStart: goal.week_start,
    goalText: goal.goal_text,
    createdAt: goal.created_at,
  };
}

export async function getProjectOptions(): Promise<TaskProjectOption[]> {
  const { userId } = await getCurrentUserId();

  if (!userId) {
    return [];
  }

  return listProjectOptionsByUser(userId);
}

export async function getTodayViewData(): Promise<TodayViewData> {
  const { userId } = await getCurrentUserId();

  if (!userId) {
    return {
      todayDateKey: getTodayDateKey(),
      todayLabel: getTodayLabel(),
      todayTasks: [],
      overdueTasks: [],
      summary: {
        total: 0,
        completed: 0,
        remaining: 0,
        percentComplete: 0,
      },
      availableProjects: [],
    };
  }

  const todayDateKey = getTodayDateKey();
  const [todayTasks, overdueTasks, availableProjects] = await Promise.all([
    listTasksForDate(userId, todayDateKey),
    listOverdueTasks(userId, todayDateKey),
    listProjectOptionsByUser(userId),
  ]);

  const orderedTodayTasks = getOrderedTaskList(todayTasks, "today");
  const orderedOverdueTasks = getOrderedTaskList(overdueTasks, "overdue");
  const completed = orderedTodayTasks.filter((task) => task.status === "done").length;
  const total = orderedTodayTasks.length;
  const remaining = Math.max(total - completed, 0);

  return {
    todayDateKey,
    todayLabel: getTodayLabel(),
    todayTasks: orderedTodayTasks,
    overdueTasks: orderedOverdueTasks,
    summary: {
      total,
      completed,
      remaining,
      percentComplete: total === 0 ? 0 : Math.round((completed / total) * 100),
    },
    availableProjects,
  };
}

export async function getWeekViewData(): Promise<WeekViewData> {
  const { userId } = await getCurrentUserId();
  const todayDateKey = getTodayDateKey();
  const weekStart = getStartOfWeek();
  const weekEnd = addDays(weekStart, 6);
  const weekStartDateKey = getTodayDateKey(weekStart);
  const weekEndDateKey = getTodayDateKey(weekEnd);
  const weekRangeLabel = getWeekRangeLabel(weekStart, weekEnd);

  const buildEmptyDays = () =>
    Array.from({ length: 7 }, (_, index) => {
      const date = addDays(weekStart, index);
      const dateKey = getTodayDateKey(date);

      return {
        dateKey,
        dayLabel: new Intl.DateTimeFormat("en-US", {
          weekday: "long",
        }).format(date),
        shortLabel: new Intl.DateTimeFormat("en-US", {
          weekday: "short",
        }).format(date),
        dayNumber: new Intl.DateTimeFormat("en-US", {
          day: "numeric",
        }).format(date),
        isToday: dateKey === todayDateKey,
        tasks: [],
        completed: 0,
        total: 0,
        plannedMinutes: 0,
      };
    });

  if (!userId) {
    return {
      todayDateKey,
      weekStartDateKey,
      weekEndDateKey,
      weekRangeLabel,
      scheduledTaskCount: 0,
      completedTaskCount: 0,
      plannedMinutes: 0,
      days: buildEmptyDays(),
      unscheduledTasks: [],
      unscheduledTaskCount: 0,
      unscheduledPlannedMinutes: 0,
      weeklyGoal: null,
    };
  }

  const [scheduledTasksResult, unscheduledTasksResult, weeklyGoalResult] =
    await Promise.allSettled([
      readWithRetry(() => listTasksForDateRange(userId, weekStartDateKey, weekEndDateKey)),
      readWithRetry(() => listUnscheduledWeekTasks(userId)),
      readWithRetry(() => getWeeklyGoalByWeekStart(userId, weekStartDateKey)),
    ]);

  const scheduledTasks =
    scheduledTasksResult.status === "fulfilled" ? scheduledTasksResult.value : [];
  const unscheduledTasks =
    unscheduledTasksResult.status === "fulfilled" ? unscheduledTasksResult.value : [];
  const weeklyGoal = weeklyGoalResult.status === "fulfilled" ? weeklyGoalResult.value : null;

  const tasksByDate = new Map<string, TaskListItem[]>();

  for (const task of scheduledTasks) {
    if (!task.scheduled_date) {
      continue;
    }

    const dateTasks = tasksByDate.get(task.scheduled_date) ?? [];
    dateTasks.push(toTaskListItem(task));
    tasksByDate.set(task.scheduled_date, dateTasks);
  }

  const days = buildEmptyDays().map((day) => {
    const orderedTasks = [...(tasksByDate.get(day.dateKey) ?? [])].sort((left, right) =>
      compareTasks(left, right, "week"),
    );

    return {
      ...day,
      tasks: orderedTasks,
      completed: orderedTasks.filter((task) => task.status === "done").length,
      total: orderedTasks.length,
      plannedMinutes: orderedTasks.reduce(
        (totalMinutes, task) => totalMinutes + (task.estimate_mins ?? 0),
        0,
      ),
    };
  });

  const allTasks = days.flatMap((day) => day.tasks);
  const orderedUnscheduledTasks = getOrderedTaskList(unscheduledTasks, "today");

  return {
    todayDateKey,
    weekStartDateKey,
    weekEndDateKey,
    weekRangeLabel,
    scheduledTaskCount: allTasks.length,
    completedTaskCount: allTasks.filter((task) => task.status === "done").length,
    plannedMinutes: allTasks.reduce(
      (totalMinutes, task) => totalMinutes + (task.estimate_mins ?? 0),
      0,
    ),
    days,
    unscheduledTasks: orderedUnscheduledTasks,
    unscheduledTaskCount: orderedUnscheduledTasks.length,
    unscheduledPlannedMinutes: orderedUnscheduledTasks.reduce(
      (totalMinutes, task) => totalMinutes + (task.estimate_mins ?? 0),
      0,
    ),
    weeklyGoal,
  };
}

export async function getProjectsBacklogViewData(): Promise<ProjectsBacklogViewData> {
  const { userId } = await getCurrentUserId();

  if (!userId) {
    return {
      backlogTasks: [],
      backlogCount: 0,
      groupedTaskCount: 0,
      projectGroups: [],
      availableProjects: [],
    };
  }

  const [backlogTasks, projectTasks, availableProjects] = await Promise.all([
    listBacklogTasks(userId),
    listTasksGroupedByProject(userId),
    listProjectOptionsByUser(userId),
  ]);

  const orderedBacklogTasks = getOrderedTaskList(backlogTasks, "overdue");
  const groups = new Map<string, ProjectTaskGroup>();

  for (const task of projectTasks) {
    if (!task.project) {
      continue;
    }

    const existingGroup = groups.get(task.project.id);
    const normalizedTask = toTaskListItem(task);

    if (existingGroup) {
      existingGroup.tasks.push(normalizedTask);
      continue;
    }

    groups.set(task.project.id, {
      project: task.project,
      tasks: [normalizedTask],
      total: 0,
      completed: 0,
      plannedMinutes: 0,
    });
  }

  const projectGroups = [...groups.values()]
    .map((group) => {
      const orderedTasks = [...group.tasks].sort((left, right) =>
        compareTasks(left, right, "today"),
      );

      return {
        ...group,
        tasks: orderedTasks,
        total: orderedTasks.length,
        completed: orderedTasks.filter((task) => task.status === "done").length,
        plannedMinutes: orderedTasks.reduce(
          (totalMinutes, task) => totalMinutes + (task.estimate_mins ?? 0),
          0,
        ),
      };
    })
    .sort((left, right) => left.project.name.localeCompare(right.project.name));

  return {
    backlogTasks: orderedBacklogTasks,
    backlogCount: orderedBacklogTasks.length,
    groupedTaskCount: projectGroups.reduce((total, group) => total + group.total, 0),
    projectGroups,
    availableProjects,
  };
}
