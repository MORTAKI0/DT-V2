"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import { createTask } from "../../actions/tasks";
import type { TaskProjectOption } from "../../lib/tasks";
import { initialTaskFormState } from "./taskFormState";

type AddTaskFormProps = Readonly<{
  availableProjects: TaskProjectOption[];
  autoFocusTitle?: boolean;
  defaultScheduledDate?: string;
  onSuccess?: () => void;
  redirectOnSuccessPath?: string;
  submitLabel?: string;
  titlePlaceholder?: string;
  variant?: "modal" | "inline";
}>;

function SubmitButton({
  pending,
  label,
}: Readonly<{
  pending: boolean;
  label: string;
}>) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-full bg-[#1db954] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#169c45] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

export default function AddTaskForm({
  availableProjects,
  autoFocusTitle = false,
  defaultScheduledDate,
  onSuccess,
  redirectOnSuccessPath,
  submitLabel = "Create task",
  titlePlaceholder = "Ship top bar polish",
  variant = "modal",
}: AddTaskFormProps) {
  const [state, formAction, pending] = useActionState(createTask, initialTaskFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (state.status !== "success") {
      return;
    }

    formRef.current?.reset();

    const scheduledDateInput = formRef.current?.elements.namedItem(
      "scheduledDate",
    ) as HTMLInputElement | null;

    if (scheduledDateInput) {
      scheduledDateInput.value = defaultScheduledDate ?? "";
    }

    const projectInput = formRef.current?.elements.namedItem(
      "projectId",
    ) as HTMLSelectElement | null;

    if (projectInput) {
      projectInput.value = "";
    }

    onSuccess?.();

    startTransition(() => {
      if (redirectOnSuccessPath && pathname === "/tasks/new") {
        router.replace(redirectOnSuccessPath);
        return;
      }

      router.refresh();
    });
  }, [defaultScheduledDate, onSuccess, pathname, redirectOnSuccessPath, router, state.status]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={variant === "modal" ? "px-6 py-5" : undefined}
    >
      <div className="space-y-5">
        <label className="block">
          <span className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Task title</span>
          <input
            autoFocus={autoFocusTitle}
            name="title"
            type="text"
            required
            maxLength={200}
            placeholder={titlePlaceholder}
            className="mt-2 w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-[#1db954]"
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block">
            <span className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Estimate</span>
            <input
              name="estimate"
              type="text"
              placeholder="1h 30m"
              className="mt-2 w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-[#1db954]"
            />
          </label>

          <label className="block">
            <span className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Scheduled date</span>
            <input
              name="scheduledDate"
              type="date"
              defaultValue={defaultScheduledDate}
              className="mt-2 w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-[#1db954]"
            />
          </label>

          <label className="block">
            <span className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Project</span>
            <select
              name="projectId"
              defaultValue=""
              className="mt-2 w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-[#1db954]"
            >
              <option value="">No project</option>
              {availableProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="min-h-6" aria-live="polite">
          {state.status === "error" ? (
            <p className="text-sm text-danger">{state.message}</p>
          ) : variant === "modal" ? (
            <p className="text-xs text-text-muted">
              Shortcut: press <span className="font-mono text-text-secondary">N</span>{" "}
              anywhere in the app when you are not typing.
            </p>
          ) : (
            <p className="text-xs text-text-muted">
              Estimates accept formats like <span className="font-mono">90</span>,{" "}
              <span className="font-mono">45m</span>,{" "}
              <span className="font-mono">2h</span>, or{" "}
              <span className="font-mono">1h 30m</span>.
            </p>
          )}
        </div>
      </div>

      <div
        className={
          variant === "modal"
            ? "mt-6 flex items-center justify-end gap-3 border-t border-border pt-5"
            : "mt-5 flex items-center justify-end"
        }
      >
        <SubmitButton pending={pending} label={submitLabel} />
      </div>
    </form>
  );
}
