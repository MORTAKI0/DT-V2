import type { Enums } from "../supabase/types";

export type TaskStatus = Enums<"task_status">;

const STATUS_ORDER: Record<TaskStatus, number> = {
  in_progress: 0,
  todo: 1,
  done: 2,
};

const HOUR_TOKEN_PATTERN = /(\d+)\s*h(?:ours?)?/gi;
const MINUTE_TOKEN_PATTERN = /(\d+)\s*m(?:in(?:ute)?s?)?/gi;

export function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, amount: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);

  return nextDate;
}

export function getStartOfWeek(date = new Date()) {
  const start = new Date(date);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + diff);

  return start;
}

export function getTodayLabel(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function getWeekRangeLabel(weekStart: Date, weekEnd: Date) {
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

export function compareNullableDates(left?: string | null, right?: string | null) {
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

export function getTaskStatusLabel(status: TaskStatus | null | undefined) {
  switch (status) {
    case "in_progress":
      return "In Progress";
    case "done":
      return "Done";
    default:
      return "To Do";
  }
}

export function getTaskStatusTone(status: TaskStatus | null | undefined) {
  switch (status) {
    case "in_progress":
      return "border-accent/20 bg-accent/10 text-accent";
    case "done":
      return "border-border bg-surface-elevated text-text-secondary";
    default:
      return "border-border bg-background text-text-secondary";
  }
}

export function formatMinutesCompact(minutes: number | null | undefined) {
  if (!minutes || minutes <= 0) {
    return null;
  }

  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (remainder === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainder}m`;
}

export function formatDurationLabel(
  minutes: number | null | undefined,
  label: string,
) {
  const compact = formatMinutesCompact(minutes);
  return compact ? `${label} ${compact}` : null;
}

export function getOverdueLabel(
  scheduledDate: string | null | undefined,
  todayDateKey: string,
) {
  if (!scheduledDate) {
    return "Unscheduled carryover";
  }

  const scheduledTime = new Date(`${scheduledDate}T00:00:00`);
  const todayTime = new Date(`${todayDateKey}T00:00:00`);
  const diffMs = todayTime.getTime() - scheduledTime.getTime();
  const daysOverdue = Math.max(1, Math.round(diffMs / 86_400_000));

  return daysOverdue === 1
    ? "Overdue by 1 day"
    : `Overdue by ${daysOverdue} days`;
}

export function getScheduledDateLabel(
  scheduledDate: string | null | undefined,
  todayDateKey: string,
) {
  if (!scheduledDate) {
    return "Backlog";
  }

  if (scheduledDate === todayDateKey) {
    return "Scheduled for today";
  }

  return `Scheduled for ${scheduledDate}`;
}

export function parseEstimate(rawValue: string | null | undefined) {
  const value = rawValue?.trim().toLowerCase() ?? "";

  if (value.length === 0) {
    return { minutes: null as number | null };
  }

  if (/^\d+$/.test(value)) {
    const minutes = Number.parseInt(value, 10);

    if (minutes <= 0) {
      return { error: "Estimate must be at least 1 minute." };
    }

    return { minutes };
  }

  let consumed = "";
  let totalMinutes = 0;

  for (const match of value.matchAll(HOUR_TOKEN_PATTERN)) {
    consumed += match[0];
    totalMinutes += Number.parseInt(match[1] ?? "0", 10) * 60;
  }

  for (const match of value.matchAll(MINUTE_TOKEN_PATTERN)) {
    consumed += match[0];
    totalMinutes += Number.parseInt(match[1] ?? "0", 10);
  }

  const normalizedValue = value.replace(/\s+/g, "");
  const normalizedConsumed = consumed.replace(/\s+/g, "");

  if (normalizedConsumed.length === 0 || normalizedConsumed !== normalizedValue) {
    return {
      error: 'Estimate must look like "90", "45m", "2h", or "1h 30m".',
    };
  }

  if (totalMinutes <= 0) {
    return { error: "Estimate must be at least 1 minute." };
  }

  return { minutes: totalMinutes };
}

export function compareTasksByStatus(leftStatus: TaskStatus, rightStatus: TaskStatus) {
  return STATUS_ORDER[leftStatus] - STATUS_ORDER[rightStatus];
}
