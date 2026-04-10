"use client";

import { useEffect } from "react";
import Link from "next/link";

import { useAddTaskModal } from "./AddTaskModalProvider";

export default function NewTaskRouteFallback() {
  const { openAddTaskModal } = useAddTaskModal();

  useEffect(() => {
    openAddTaskModal();
  }, [openAddTaskModal]);

  return (
    <div className="flex min-h-full flex-col gap-6 pb-10">
      <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
          New Task
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
          Task creation now lives in the shared modal
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
          This route stays as a fallback entry point, but the app shell now opens the global add-task modal automatically.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openAddTaskModal}
            className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-dark"
          >
            Open add-task modal
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-3 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            Back to dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
