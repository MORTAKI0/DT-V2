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
  "--token-accent": "#1db954",
  "--token-accent-dark": "#169c45",
  "--token-warning": "#d97706",
  "--token-danger": "#dc2626",
  "--token-text-primary": "#1d1d1f",
  "--token-text-secondary": "#6e6e73",
  "--token-text-muted": "#86868b",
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
        <h1 className="text-[2rem] font-bold tracking-[-0.04em] text-[#1d1d1f]">
          Week View
        </h1>
        <p className="mt-2 text-sm text-text-secondary">{weekRangeLabel.toUpperCase()}</p>
      </section>

      <section className="grid gap-4 xl:grid-cols-4">
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">Total Focused Hours</p>
            <CalendarRange className="h-5 w-5 text-[#1db954]" />
          </div>
          <p className="font-display-metric mt-4 text-[2rem] text-[#1d1d1f]">{focusedHours}</p>
          <p className="mt-2 text-[0.75rem] font-medium text-[#1db954]">+12% vs last week</p>
        </article>
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">Tasks Completed</p>
            <Target className="h-5 w-5 text-[#1db954]" />
          </div>
          <p className="font-display-metric mt-4 text-[2rem] text-[#1d1d1f]">{completedTaskCount}</p>
          <p className="mt-2 text-[0.75rem] font-medium text-[#1db954]">{completionRate}% daily goal</p>
        </article>
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">Deep Work Streak</p>
            <Zap className="h-5 w-5 text-[#1db954]" />
          </div>
          <p className="font-display-metric mt-4 text-[2rem] text-[#1d1d1f]">{deepWorkStreak} Days</p>
          <p className="mt-2 text-[0.75rem] font-medium text-[#1db954]">{unscheduledTaskCount} backlog waiting</p>
        </article>
        <article
          className="rounded-[12px] px-6 py-6"
          style={{
            background: "rgba(29,185,84,0.06)",
            border: "1px solid rgba(29,185,84,0.2)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#169c45]">Current Velocity</p>
          <div className="mt-4 flex items-end gap-2">
            <p className="font-display-metric text-[2rem] leading-none text-[#169c45]">{velocity}</p>
            <p className="pb-1 text-[0.65rem] uppercase tracking-[0.08em] text-text-secondary">tasks/hr</p>
          </div>
          <p className="mt-2 text-[0.75rem] font-medium text-[#1db954]">+8% vs last week</p>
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
