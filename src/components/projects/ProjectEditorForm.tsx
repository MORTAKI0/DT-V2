"use client";

import { startTransition, useActionState, useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";

import { createProject, updateProject } from "../../actions/projects";
import {
  DEFAULT_PROJECT_COLOR,
  PROJECT_COLOR_OPTIONS,
} from "../../lib/projects-shared";
import type { ProjectListItem } from "../../lib/projects-shared";
import {
  initialProjectFormState,
  type ProjectFormState,
} from "./projectFormState";

type ProjectEditorFormProps = Readonly<{
  mode: "create" | "edit";
  onSuccess?: () => void;
  project?: ProjectListItem;
  submitLabel?: string;
}>;

function FieldHint({
  state,
  idleText,
}: Readonly<{
  state: ProjectFormState;
  idleText: string;
}>) {
  return (
    <div className="min-h-6" aria-live="polite">
      {state.status === "error" ? (
        <p className="text-sm text-danger">{state.message}</p>
      ) : state.status === "success" ? (
        <p className="text-sm text-accent">{state.message}</p>
      ) : (
        <p className="text-xs text-text-muted">{idleText}</p>
      )}
    </div>
  );
}

export default function ProjectEditorForm({
  mode,
  onSuccess,
  project,
  submitLabel,
}: ProjectEditorFormProps) {
  const action = mode === "create" ? createProject : updateProject;
  const [state, formAction, pending] = useActionState(action, initialProjectFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const descriptionId = useId();

  useEffect(() => {
    if (state.status !== "success") {
      return;
    }

    if (mode === "create") {
      formRef.current?.reset();
    }

    onSuccess?.();

    startTransition(() => {
      router.refresh();
    });
  }, [mode, onSuccess, router, state.status]);

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {project ? <input type="hidden" name="projectId" value={project.id} /> : null}

      <label className="block">
        <span className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">New Project Name</span>
        <input
          autoComplete="off"
          defaultValue={project?.name ?? ""}
          maxLength={80}
          name="name"
          placeholder="Velocity rebuild"
          required
          type="text"
          className="mt-2 w-full rounded-[10px] border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
        />
      </label>

      <label className="block">
        <span className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Description</span>
        <textarea
          aria-describedby={descriptionId}
          className="mt-2 min-h-28 w-full rounded-[10px] border border-border bg-background px-4 py-3 text-sm leading-6 text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
          defaultValue={project?.description ?? ""}
          maxLength={400}
          name="description"
          placeholder="What this project is trying to ship, protect, or simplify."
        />
        <p id={descriptionId} className="mt-2 text-xs text-text-muted">
          Optional. Keep it sharp enough that future task triage still makes sense.
        </p>
      </label>

      <fieldset>
        <legend className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Priority</legend>
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {PROJECT_COLOR_OPTIONS.map((option) => {
            const inputId = `${mode}-${project?.id ?? "new"}-${option.value.slice(1)}`;
            const checkedColor = project?.color ?? DEFAULT_PROJECT_COLOR;

            return (
              <label
                key={option.value}
                htmlFor={inputId}
                className="group cursor-pointer"
                title={option.label}
              >
                <input
                  className="peer sr-only"
                  defaultChecked={checkedColor === option.value}
                  id={inputId}
                  name="color"
                  type="radio"
                  value={option.value}
                />
                <span className="flex flex-col items-center gap-2">
                  <span
                    className="h-10 w-full rounded-control border border-border transition-transform duration-150 peer-checked:scale-[1.04] peer-checked:border-white/20 peer-checked:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_18px_40px_rgba(0,0,0,0.24)] group-hover:scale-[1.02]"
                    style={{ backgroundColor: option.value }}
                  />
                  <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-text-muted peer-checked:text-text-primary">
                    {option.label}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <FieldHint
        idleText={
          mode === "create"
            ? "New projects appear here immediately and become available anywhere task forms need project context."
            : "Metadata changes refresh the project cards and every project picker across the app."
        }
        state={state}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center rounded-[12px] bg-accent px-4 py-3.5 text-base font-semibold text-background transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Saving..."
            : submitLabel ?? (mode === "create" ? "Initialize Project" : "Save changes")}
        </button>
      </div>
    </form>
  );
}
