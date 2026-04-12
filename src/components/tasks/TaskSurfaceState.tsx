"use client";

import TaskRouteRetry from "./TaskRouteRetry";

type TaskSurfaceStateProps = Readonly<{
  description: string;
  eyebrow: string;
  title: string;
  variant: "empty" | "error" | "loading";
}>;

export default function TaskSurfaceState({
  description,
  eyebrow,
  title,
  variant,
}: TaskSurfaceStateProps) {
  return (
    <section className="rounded-card border border-border bg-surface px-6 py-6" style={{ boxShadow: "var(--shadow-elevated)" }}>
      <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
        {description}
      </p>

      {variant === "loading" ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-card border border-border bg-background/50"
            />
          ))}
        </div>
      ) : null}

      {variant === "error" ? (
        <div className="mt-6">
          <TaskRouteRetry />
        </div>
      ) : null}
    </section>
  );
}
