import type { TodaySummary } from "@/src/lib/tasks";

type TodayHeaderProps = Readonly<{
  dateLabel: string;
  overdueCount: number;
  summary: TodaySummary;
}>;

function StatCard({
  label,
  value,
  tone = "default",
}: Readonly<{
  label: string;
  value: string | number;
  tone?: "default" | "accent" | "warning";
}>) {
  const toneClassName =
    tone === "accent"
      ? "border-accent/20 bg-accent/10 text-accent"
      : tone === "warning"
        ? "border-warning/20 bg-warning/10 text-warning"
        : "border-border bg-surface-elevated text-text-primary";

  return (
    <div className={`rounded-card border px-4 py-4 ${toneClassName}`}>
      <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

export default function TodayHeader({
  dateLabel,
  overdueCount,
  summary,
}: TodayHeaderProps) {
  return (
    <section className="overflow-hidden rounded-card border border-border bg-surface shadow-[0_28px_80px_rgba(0,0,0,0.26)]">
      <div className="border-b border-border px-6 py-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
              Today
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-text-primary">
                {dateLabel}
              </h1>
              <span className="rounded-pill border border-border bg-surface-elevated px-3 py-1 text-xs font-mono uppercase tracking-[0.18em] text-text-secondary">
                {summary.total} planned
              </span>
              {overdueCount > 0 ? (
                <span className="rounded-pill border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-mono uppercase tracking-[0.18em] text-warning">
                  {overdueCount} overdue
                </span>
              ) : null}
            </div>
            <p className="mt-3 max-w-xl text-sm leading-7 text-text-secondary">
              See what is live, what is queued, and what is already closed without leaving the shell.
            </p>
          </div>

          <div className="min-w-0 rounded-card border border-border bg-background/60 px-5 py-4 lg:w-[20rem]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
                  Progress
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-text-primary">
                  {summary.percentComplete}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-text-secondary">
                  {summary.completed} complete
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {summary.remaining} remaining
                </p>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-pill bg-surface-elevated">
              <div
                className="h-full rounded-pill bg-accent transition-[width]"
                style={{ width: `${summary.percentComplete}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 px-6 py-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Scheduled" value={summary.total} />
        <StatCard label="Complete" value={summary.completed} tone="accent" />
        <StatCard label="Remaining" value={summary.remaining} />
        <StatCard label="Overdue" value={overdueCount} tone="warning" />
      </div>
    </section>
  );
}
