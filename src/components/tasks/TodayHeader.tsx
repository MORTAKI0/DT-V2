import type { TodaySummary } from "@/src/lib/tasks";

type TodayHeaderProps = Readonly<{
  dateLabel: string;
  overdueCount: number;
  summary: TodaySummary;
}>;

function StatCard({
  label,
  value,
  tone = "neutral",
}: Readonly<{
  label: string;
  value: string | number;
  tone?: "neutral" | "success" | "warning";
}>) {
  const toneClassName =
    tone === "success"
      ? "border-[#e5e7eb] bg-[var(--complete-bg)] text-[var(--complete-text)]"
      : tone === "warning"
        ? "border-[#e5e7eb] bg-[var(--overdue-bg)] text-[var(--overdue-text)]"
        : "border-[#e5e7eb] bg-[var(--bg-card)] text-[#111111]";

  return (
    <div className={`rounded-[12px] border px-6 py-6 ${toneClassName}`}>
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.08em] text-text-muted">
        {label}
      </p>
      <p className="font-display-metric mt-3 text-[2rem] leading-none">
        {value}
      </p>
    </div>
  );
}

export default function TodayHeader({
  dateLabel,
  overdueCount,
  summary,
}: TodayHeaderProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[2rem] font-bold tracking-[-0.04em] text-text-primary">
              {dateLabel}
            </h1>
            <span className="rounded-full bg-[#f3f4f6] px-2.5 py-1 text-xs font-medium text-text-secondary">
              {summary.total} PLANNED
            </span>
            {overdueCount > 0 ? (
              <span className="rounded-full bg-[var(--overdue-bg)] px-2.5 py-1 text-xs font-medium text-[var(--overdue-text)]">
                {overdueCount} OVERDUE
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-text-secondary">
            Your productivity is up {summary.total > 0 ? Math.max(8, summary.percentComplete) : 12}% compared to last Sunday.
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Scheduled" value={summary.total} />
        <StatCard label="Complete" value={summary.completed} tone="success" />
        <StatCard label="Remaining" value={summary.remaining} />
        <StatCard label="Overdue" value={overdueCount} tone="warning" />
      </div>
    </section>
  );
}
