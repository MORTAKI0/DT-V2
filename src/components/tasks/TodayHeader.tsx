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
      ? "border-border bg-[#f0fdf4] text-[#16a34a]"
      : tone === "warning"
        ? "border-border bg-[#fffbeb] text-[#d97706]"
        : "border-border bg-[#f9f9f9] text-[#111111]";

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
    <section className="space-y-5">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-3xl">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-text-muted">
            Focused Session
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-[2rem] font-bold tracking-[-0.04em] text-text-primary">
              {dateLabel}
            </h1>
            <span className="rounded-full bg-[#f3f4f6] px-2.5 py-1 text-xs font-medium text-text-secondary">
              {summary.total} PLANNED
            </span>
            {overdueCount > 0 ? (
              <span className="rounded-full bg-[#fffbeb] px-2.5 py-1 text-xs font-medium text-[#d97706]">
                {overdueCount} OVERDUE
              </span>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 rounded-[12px] border border-border bg-white px-5 py-4">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-text-muted">
            Daily Goal
          </p>
          <div className="mt-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-3xl font-bold tracking-[-0.04em] text-[#22c55e]">
                {summary.percentComplete}%
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                {summary.completed} complete, {summary.remaining} remaining
              </p>
            </div>
            <div className="w-28">
              <div className="h-1.5 overflow-hidden rounded-full bg-[#e5e7eb]">
                <div
                  className="h-full rounded-full bg-[#22c55e] transition-[width]"
                  style={{ width: `${summary.percentComplete}%` }}
                />
              </div>
            </div>
          </div>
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
