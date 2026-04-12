import { CalendarRange, Target, Zap } from "lucide-react";
import type { CSSProperties } from "react";

import WeekBoard from "@/src/components/week/WeekBoard";
import { getWeekViewData } from "@/src/lib/tasks";

const weekTheme = {
  "--token-background": "#ffffff",
  "--token-bg": "#ffffff",
  "--token-surface": "#ffffff",
  "--token-surface-elevated": "#f9fafb",
  "--token-border": "#e5e7eb",
  "--token-accent": "#22c55e",
  "--token-accent-dark": "#16a34a",
  "--token-warning": "#d97706",
  "--token-danger": "#dc2626",
  "--token-text-primary": "#111111",
  "--token-text-secondary": "#6b7280",
  "--token-text-muted": "#9ca3af",
} as CSSProperties;

export default async function WeekPage() {
  const {
    completedTaskCount,
    days,
    plannedMinutes,
    scheduledTaskCount,
    todayDateKey,
    unscheduledPlannedMinutes,
    unscheduledTaskCount,
    unscheduledTasks,
    weeklyGoal,
    weekEndDateKey,
    weekRangeLabel,
    weekStartDateKey,
  } = await getWeekViewData();

  const completionRate =
    scheduledTaskCount === 0
      ? 0
      : Math.round((completedTaskCount / scheduledTaskCount) * 100);
  const deepWorkStreak = Math.min(7, Math.max(1, days.filter((day) => day.completed > 0).length));
  const focusedHours = (plannedMinutes / 60).toFixed(1);
  const velocity = scheduledTaskCount === 0 ? 0.85 : Number((completedTaskCount / scheduledTaskCount).toFixed(2));

  return (
    <div style={weekTheme} className="flex min-h-full flex-col gap-6 pb-10 text-text-primary">
      <section className="px-1 py-2">
        <h1 className="text-[2rem] font-bold tracking-[-0.04em] text-[#111111]">
          Week View
        </h1>
        <p className="mt-2 text-sm text-text-secondary">{weekRangeLabel.toUpperCase()}</p>
      </section>

      <section className="grid gap-4 xl:grid-cols-4">
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#9ca3af]">Total Focused Hours</p>
            <CalendarRange className="h-5 w-5 text-[#22c55e]" />
          </div>
          <p className="font-display-metric mt-4 text-[2rem] text-[#111111]">{focusedHours}</p>
          <p className="mt-2 text-[0.75rem] font-medium text-[#22c55e]">+12% vs last week</p>
        </article>
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#9ca3af]">Tasks Completed</p>
            <Target className="h-5 w-5 text-[#22c55e]" />
          </div>
          <p className="font-display-metric mt-4 text-[2rem] text-[#111111]">{completedTaskCount}</p>
          <p className="mt-2 text-[0.75rem] font-medium text-[#22c55e]">{completionRate}% daily goal</p>
        </article>
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#9ca3af]">Deep Work Streak</p>
            <Zap className="h-5 w-5 text-[#22c55e]" />
          </div>
          <p className="font-display-metric mt-4 text-[2rem] text-[#111111]">{deepWorkStreak} Days</p>
          <p className="mt-2 text-[0.75rem] font-medium text-[#22c55e]">{unscheduledTaskCount} backlog waiting</p>
        </article>
        <article className="rounded-[12px] border border-[#bbf7d0] bg-[#f0fdf4] px-6 py-6 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#16a34a]">Current Velocity</p>
          <div className="mt-4 flex items-end gap-2">
            <p className="font-display-metric text-[2rem] leading-none text-[#16a34a]">{velocity}</p>
            <p className="pb-1 text-[0.65rem] uppercase tracking-[0.08em] text-text-secondary">tasks/hr</p>
          </div>
          <p className="mt-2 text-[0.75rem] font-medium text-[#22c55e]">+8% vs last week</p>
        </article>
      </section>

      <WeekBoard weekData={{
        completedTaskCount,
        days,
        plannedMinutes,
        scheduledTaskCount,
        todayDateKey,
        weekRangeLabel,
        weekStartDateKey,
        weekEndDateKey,
        unscheduledTasks,
        unscheduledTaskCount,
        unscheduledPlannedMinutes,
        weeklyGoal,
      }} />
    </div>
  );
}
