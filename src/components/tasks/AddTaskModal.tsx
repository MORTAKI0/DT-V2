"use client";

import { useActionState, useEffect, useRef, startTransition } from "react";
import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { createTask } from "../../actions/tasks";
import { initialCreateTaskFormState } from "./createTaskFormState";

type AddTaskModalProps = Readonly<{
  isOpen: boolean;
  onClose: () => void;
}>;

function SubmitButton({ pending }: Readonly<{ pending: boolean }>) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-pill bg-accent px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Creating..." : "Create task"}
    </button>
  );
}

export default function AddTaskModal({
  isOpen,
  onClose,
}: AddTaskModalProps) {
  const [state, formAction, pending] = useActionState(
    createTask,
    initialCreateTaskFormState,
  );
  const titleRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      titleRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  useEffect(() => {
    if (state.status !== "success") {
      return;
    }

    formRef.current?.reset();
    onClose();

    startTransition(() => {
      if (pathname === "/tasks/new") {
        router.replace("/dashboard");
        return;
      }

      router.refresh();
    });
  }, [onClose, pathname, router, state.status]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/72 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl rounded-card border border-border bg-surface shadow-[0_32px_80px_rgba(0,0,0,0.42)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.24em] text-text-muted">
              Quick Capture
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">
              Add task
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Create a task once and let the shared shell pick it up everywhere else.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface-elevated text-text-secondary transition-colors hover:text-text-primary"
            aria-label="Close add task modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form ref={formRef} action={formAction} className="px-6 py-5">
          <div className="space-y-5">
            <label className="block">
              <span className="text-sm font-medium text-text-primary">
                Task title
              </span>
              <input
                ref={titleRef}
                name="title"
                type="text"
                required
                maxLength={200}
                placeholder="Ship top bar polish"
                className="mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-text-primary">
                  Scheduled date
                </span>
                <input
                  name="scheduledDate"
                  type="date"
                  className="mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-text-primary">
                  Estimate (minutes)
                </span>
                <input
                  name="estimateMins"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="45"
                  className="mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent"
                />
              </label>
            </div>

            <div className="min-h-6" aria-live="polite">
              {state.status === "error" ? (
                <p className="text-sm text-danger">{state.message}</p>
              ) : (
                <p className="text-xs text-text-muted">
                  Shortcut: press <span className="font-mono text-text-secondary">N</span> anywhere in the app when you are not typing.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
            >
              Cancel
            </button>
            <SubmitButton pending={pending} />
          </div>
        </form>
      </div>
    </div>
  );
}
