export default function DashboardPage() {
  return (
    <div className="flex min-h-full flex-col gap-6 pb-10">
      <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
          Dashboard
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
          Welcome back to DoItTimer
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
          Your authenticated app shell is now session-aware. This route is
          protected by the `(app)` layout and ready for the Today, Week, and
          Projects screens to plug into the shared sidebar.
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
          <p className="text-xs font-mono uppercase tracking-[0.24em] text-text-muted">
            Today
          </p>
          <div className="mt-4 space-y-3">
            {[
              "Plan the first deep-work block",
              "Resume the active timer session",
              "Review task carry-over from yesterday",
            ].map((item) => (
              <div
                key={item}
                className="rounded-control border border-border bg-surface-elevated px-4 py-4 text-sm text-text-secondary"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
          <p className="text-xs font-mono uppercase tracking-[0.24em] text-text-muted">
            Focus Meter
          </p>
          <div className="mt-4 rounded-card border border-border bg-background px-5 py-6">
            <p className="text-4xl font-semibold tracking-tight text-text-primary">
              02:15
            </p>
            <p className="mt-2 text-sm text-text-secondary">
              Structured shell region ready for future timer widgets and quick
              controls.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
