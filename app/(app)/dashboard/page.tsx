import { CalendarDays, CheckCheck, Gauge, TimerReset } from "lucide-react";
import type { CSSProperties } from "react";

const dashboardTheme = {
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

const todayTasks = [
  { title: "Warm up planning pass", estimate: "15m", state: "completed" as const },
  { title: "Refine Dashboard light theme", estimate: "45m", state: "active" as const },
  { title: "Queue Week view polish", estimate: "30m", state: "todo" as const },
];

const statCards = [
  { icon: Gauge, label: "Focus Score", value: "88%" },
  { icon: CheckCheck, label: "Tasks Finished", value: "12" },
  { icon: TimerReset, label: "Average Session", value: "4.2h" },
];

function DashboardTaskRow({
  estimate,
  state,
  title,
}: Readonly<{
  estimate: string;
  state: "completed" | "active" | "todo";
  title: string;
}>) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[8px] border border-[#e5e7eb] bg-white px-4 py-3">
      <div className="min-w-0 flex items-center gap-3">
        {state === "completed" ? (
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[rgba(29,185,84,0.07)] text-[#169c45]">
            <CheckCheck className="h-3.5 w-3.5" />
          </span>
        ) : (
          <span className="h-2.5 w-2.5 rounded-full bg-[#d1d5db]" />
        )}
        <p
          className={`truncate text-sm ${
            state === "completed"
              ? "text-text-secondary line-through"
              : "font-medium text-text-primary"
          }`}
        >
          {title}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {state === "active" ? (
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#1db954]"
            style={{ background: "rgba(29,185,84,0.10)", border: "1px solid rgba(29,185,84,0.2)" }}
          >
            Active
          </span>
        ) : null}
        <span className="rounded-full bg-[#f3f4f6] px-2.5 py-1 text-[0.7rem] text-[#374151]">
          {estimate}
        </span>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: Readonly<{ icon: typeof Gauge; label: string; value: string }>) {
  return (
    <article
      className="flex min-h-[128px] flex-col justify-between rounded-[14px] bg-[#f5f5f7] px-6 py-6"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <Icon className="h-[18px] w-[18px] text-[#1db954]" />
      <div>
        <p
          className="font-display-metric text-[2.25rem] leading-none text-[#1d1d1f]"
          style={{ fontFeatureSettings: '"tnum"' }}
        >
          {value}
        </p>
        <p className="mt-1.5 text-[13px] font-medium text-[#86868b]">
          {label}
        </p>
      </div>
    </article>
  );
}

export default function DashboardPage() {
  return (
    <div style={dashboardTheme} className="flex min-h-full flex-col gap-6 pb-10 text-text-primary">
      <section className="px-1 py-1">
        <h1 className="text-[2rem] font-bold tracking-[-0.04em] text-[#1d1d1f]">
          Welcome back, DoItTimer
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          You have 4 deep-focus sessions planned for today...
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr_0.95fr]">
        <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">
              Today
            </p>
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#169c45]">
              4 Tasks
            </p>
          </div>
          <div className="mt-5 space-y-3">
            {todayTasks.map((task) => (
              <DashboardTaskRow
                key={task.title}
                estimate={task.estimate}
                state={task.state}
                title={task.title}
              />
            ))}
          </div>
        </article>

        <div className="space-y-4">
          <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">
              Focus Meter
            </p>

            <div className="mt-6 flex items-center justify-between gap-6">
              <div>
                <p
                  className="font-display-metric text-[3.75rem] leading-none text-[#1d1d1f]"
                  style={{ fontFeatureSettings: '"tnum"' }}
                >
                  24
                </p>
                <p className="mt-3 text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">
                  Minutes Elapsed
                </p>
              </div>

              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#d1d5db"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#1db954"
                    strokeLinecap="round"
                    strokeWidth="10"
                    strokeDasharray="301.59"
                    strokeDashoffset="84.45"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <TimerReset className="h-5 w-5 text-[#1db954]" />
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#e5e7eb] pt-5">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">
                  Streak
                </p>
                <p className="mt-2 text-xl font-bold text-[#1d1d1f]">24</p>
              </div>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-[#86868b]">
                  Total
                </p>
                <p className="mt-2 text-xl font-bold text-[#1d1d1f]">17</p>
              </div>
            </div>
          </article>

          <article className="rounded-[12px] border border-[#e5e7eb] bg-[#f4f4f4] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex h-14 w-14 items-center justify-center rounded-[16px] border border-[#e5e7eb] bg-white">
              <CalendarDays className="h-6 w-6 text-[#86868b]" />
            </div>
            <p className="mt-4 text-xl font-bold text-[#1d1d1f]">
              Start your focus streak today!
            </p>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Consistently hitting your goals is the key to deep work mastery.
            </p>
          </article>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {statCards.map((card) => (
          <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value} />
        ))}
      </section>
    </div>
  );
}
