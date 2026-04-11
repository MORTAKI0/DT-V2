"use client";

import { useActionState, useState } from "react";
import { Flag } from "lucide-react";

import { upsertWeeklyGoal } from "@/src/actions/weekly-goals";
import { initialWeeklyGoalFormState } from "@/src/actions/weekly-goals-state";
import type { WeeklyGoalRecord } from "@/src/lib/tasks";

type WeeklyGoalCardProps = Readonly<{
  weekLabel: string;
  weekStartDateKey: string;
  weeklyGoal: WeeklyGoalRecord | null;
}>;

export default function WeeklyGoalCard({
  weekLabel,
  weekStartDateKey,
  weeklyGoal,
}: WeeklyGoalCardProps) {
  const [formState, formAction, pending] = useActionState(
    upsertWeeklyGoal,
    {
      ...initialWeeklyGoalFormState,
      goalText: weeklyGoal?.goalText ?? "",
    },
  );
  const [goalText, setGoalText] = useState(weeklyGoal?.goalText ?? "");

  return (
    <section className="relative overflow-hidden rounded-card border border-border bg-surface px-5 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
      <div className="absolute top-0 right-0 h-28 w-28 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
              Weekly Goal
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              Keep the week pointed at one outcome.
            </h2>
            <p className="mt-3 text-sm leading-7 text-text-secondary">
              {weekLabel}
            </p>
          </div>

          <span className="flex h-11 w-11 items-center justify-center rounded-pill border border-accent/20 bg-accent/10 text-accent">
            <Flag className="h-5 w-5" />
          </span>
        </div>

        <form action={formAction} className="mt-5">
          <input type="hidden" name="weekStart" value={weekStartDateKey} />
          <label className="block">
            <span className="text-sm font-medium text-text-primary">
              Goal for this week
            </span>
            <textarea
              name="goalText"
              rows={4}
              value={goalText}
              onChange={(event) => setGoalText(event.target.value)}
              placeholder="Land the main planning interaction without losing the calm of the week view."
              className="mt-3 w-full resize-none rounded-card border border-border bg-background px-4 py-4 text-sm leading-7 text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
            />
          </label>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-h-5">
              {formState.status === "error" ? (
                <p className="text-sm text-danger">{formState.message}</p>
              ) : formState.status === "success" ? (
                <p className="text-sm text-accent">{formState.message}</p>
              ) : weeklyGoal?.goalText ? (
                <p className="text-xs text-text-muted">
                  This field edits the single goal record pinned to the active week.
                </p>
              ) : (
                <p className="text-xs text-text-muted">
                  Keep it short, specific, and measurable enough to steer the week.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {weeklyGoal?.goalText || goalText ? (
                <button
                  type="button"
                  onClick={() => setGoalText(weeklyGoal?.goalText ?? formState.goalText)}
                  className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
                >
                  Reset
                </button>
              ) : null}
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? "Saving..." : weeklyGoal?.goalText ? "Update goal" : "Save goal"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
