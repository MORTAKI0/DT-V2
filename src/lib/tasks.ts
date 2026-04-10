import "server-only";

import { createClient } from "./supabase/server";
import type { Enums, Tables } from "./supabase/types";

export type TaskStatus = Enums<"task_status">;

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
>;

export type TodaySummary = {
  total: number;
  completed: number;
  remaining: number;
  percentComplete: number;
};

export type TodayViewData = {
  todayDateKey: string;
  todayLabel: string;
  todayTasks: TaskListItem[];
  overdueTasks: TaskListItem[];
  summary: TodaySummary;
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

export type WeekViewData = {
  todayDateKey: string;
  weekStartDateKey: string;
  weekEndDateKey: string;
  weekRangeLabel: string;
  scheduledTaskCount: number;
  completedTaskCount: number;
  plannedMinutes: number;
  days: WeekDayBucket[];
};

const STATUS_ORDER: Record<TaskStatus, number> = {
  in_progress: 0,
  todo: 1,
  done: 2,
};

const TASK_COLUMNS =
  "id, title, status, scheduled_date, estimate_mins, actual_mins, timer_started_at, completed_at, created_at";

function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function addDays(date: Date, amount: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);

  return nextDate;
}

function getStartOfWeek(date = new Date()) {
  const start = new Date(date);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + diff);

  return start;
}

function getTodayLabel(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

function getWeekRangeLabel(weekStart: Date, weekEnd: Date) {
  const startMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(weekStart);
  const endMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(weekEnd);
  const startDay = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
  }).format(weekStart);
  const endDay = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
  }).format(weekEnd);
  const endYear = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
  }).format(weekEnd);

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay} - ${endDay}, ${endYear}`;
  }

  return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${endYear}`;
}

function compareNullableDates(left?: string | null, right?: string | null) {
  if (!left && !right) {
    return 0;
  }

  if (!left) {
    return 1;
  }

  if (!right) {
    return -1;
  }

  return left.localeCompare(right);
}

function compareTodayTasks(left: TaskListItem, right: TaskListItem) {
  const leftStatus = left.status ?? "todo";
  const rightStatus = right.status ?? "todo";
  const statusDifference = STATUS_ORDER[leftStatus] - STATUS_ORDER[rightStatus];

  if (statusDifference !== 0) {
    return statusDifference;
  }

  const activityDifference = compareNullableDates(
    left.timer_started_at,
    right.timer_started_at,
  );
  if (activityDifference !== 0 && leftStatus === "in_progress") {
    return activityDifference;
  }

  const completionDifference = compareNullableDates(
    left.completed_at,
    right.completed_at,
  );
  if (completionDifference !== 0 && leftStatus === "done") {
    return completionDifference;
  }

  const createdDifference = compareNullableDates(left.created_at, right.created_at);
  if (createdDifference !== 0) {
    return createdDifference;
  }

  return left.title.localeCompare(right.title);
}

function compareOverdueTasks(left: TaskListItem, right: TaskListItem) {
  const leftStatus = left.status ?? "todo";
  const rightStatus = right.status ?? "todo";
  const statusDifference = STATUS_ORDER[leftStatus] - STATUS_ORDER[rightStatus];

  if (statusDifference !== 0) {
    return statusDifference;
  }

  const scheduledDifference = compareNullableDates(
    left.scheduled_date,
    right.scheduled_date,
  );
  if (scheduledDifference !== 0) {
    return scheduledDifference;
  }

  const createdDifference = compareNullableDates(left.created_at, right.created_at);
  if (createdDifference !== 0) {
    return createdDifference;
  }

  return left.title.localeCompare(right.title);
}

function compareWeekTasks(left: TaskListItem, right: TaskListItem) {
  const leftStatus = left.status ?? "todo";
  const rightStatus = right.status ?? "todo";
  const statusDifference = STATUS_ORDER[leftStatus] - STATUS_ORDER[rightStatus];

  if (statusDifference !== 0) {
    return statusDifference;
  }

  const completionDifference = compareNullableDates(
    left.completed_at,
    right.completed_at,
  );
  if (completionDifference !== 0 && leftStatus === "done") {
    return completionDifference;
  }

  const createdDifference = compareNullableDates(left.created_at, right.created_at);
  if (createdDifference !== 0) {
    return createdDifference;
  }

  return left.title.localeCompare(right.title);
}

export async function getTodayViewData(): Promise<TodayViewData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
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
    };
  }

  const todayDateKey = getTodayDateKey();
  const todayLabel = getTodayLabel();

  const todayQuery = supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", user.id)
    .eq("scheduled_date", todayDateKey);

  const overdueQuery = supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", user.id)
    .lt("scheduled_date", todayDateKey)
    .neq("status", "done");

  const [{ data: todayTasks, error: todayError }, { data: overdueTasks, error: overdueError }] =
    await Promise.all([todayQuery, overdueQuery]);

  if (todayError) {
    throw new Error(`Could not load today's tasks: ${todayError.message}`);
  }

  if (overdueError) {
    throw new Error(`Could not load overdue tasks: ${overdueError.message}`);
  }

  const orderedTodayTasks = [...(todayTasks ?? [])].sort(compareTodayTasks);
  const orderedOverdueTasks = [...(overdueTasks ?? [])].sort(compareOverdueTasks);
  const completed = orderedTodayTasks.filter((task) => task.status === "done").length;
  const total = orderedTodayTasks.length;
  const remaining = Math.max(total - completed, 0);

  return {
    todayDateKey,
    todayLabel,
    todayTasks: orderedTodayTasks,
    overdueTasks: orderedOverdueTasks,
    summary: {
      total,
      completed,
      remaining,
      percentComplete: total === 0 ? 0 : Math.round((completed / total) * 100),
    },
  };
}

export async function getWeekViewData(): Promise<WeekViewData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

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

  if (!user) {
    return {
      todayDateKey,
      weekStartDateKey,
      weekEndDateKey,
      weekRangeLabel,
      scheduledTaskCount: 0,
      completedTaskCount: 0,
      plannedMinutes: 0,
      days: buildEmptyDays(),
    };
  }

  const { data: scheduledTasks, error } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("user_id", user.id)
    .gte("scheduled_date", weekStartDateKey)
    .lte("scheduled_date", weekEndDateKey);

  if (error) {
    throw new Error(`Could not load week tasks: ${error.message}`);
  }

  const tasksByDate = new Map<string, TaskListItem[]>();

  for (const task of scheduledTasks ?? []) {
    if (!task.scheduled_date) {
      continue;
    }

    const dateTasks = tasksByDate.get(task.scheduled_date) ?? [];
    dateTasks.push(task);
    tasksByDate.set(task.scheduled_date, dateTasks);
  }

  const days = buildEmptyDays().map((day) => {
    const orderedTasks = [...(tasksByDate.get(day.dateKey) ?? [])].sort(compareWeekTasks);

    return {
      ...day,
      tasks: orderedTasks,
      completed: orderedTasks.filter((task) => task.status === "done").length,
      total: orderedTasks.length,
      plannedMinutes: orderedTasks.reduce(
        (total, task) => total + (task.estimate_mins ?? 0),
        0,
      ),
    };
  });

  const allTasks = days.flatMap((day) => day.tasks);

  return {
    todayDateKey,
    weekStartDateKey,
    weekEndDateKey,
    weekRangeLabel,
    scheduledTaskCount: allTasks.length,
    completedTaskCount: allTasks.filter((task) => task.status === "done").length,
    plannedMinutes: allTasks.reduce((total, task) => total + (task.estimate_mins ?? 0), 0),
    days,
  };
}
