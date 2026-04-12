import type { Tables } from "./supabase/types";

export type ProjectColorOption = {
  value: string;
  label: string;
};

export const PROJECT_COLOR_OPTIONS: ProjectColorOption[] = [
  { value: "#22c55e", label: "Signal" },
  { value: "#14b8a6", label: "Tide" },
  { value: "#0ea5e9", label: "Current" },
  { value: "#6366f1", label: "Indigo" },
  { value: "#a855f7", label: "Pulse" },
  { value: "#ec4899", label: "Rose" },
  { value: "#f97316", label: "Amber" },
  { value: "#ef4444", label: "Alert" },
];

export const DEFAULT_PROJECT_COLOR = PROJECT_COLOR_OPTIONS[0]?.value ?? "#22c55e";

export type ProjectListItem = Pick<
  Tables<"projects">,
  "id" | "name" | "description" | "color" | "created_at"
> & {
  totalTasks: number;
  completedTasks: number;
  scheduledTasks: number;
  backlogTasks: number;
  plannedMinutes: number;
};
