"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

import type { TaskProjectOption } from "../../lib/tasks";
import AddTaskForm from "./AddTaskForm";

type AddTaskModalProps = Readonly<{
  availableProjects: TaskProjectOption[];
  isOpen: boolean;
  onClose: () => void;
}>;

export default function AddTaskModal({
  availableProjects,
  isOpen,
  onClose,
}: AddTaskModalProps) {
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
      data-testid="add-task-modal"
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.28)", backdropFilter: "blur(8px)" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl rounded-card border border-border bg-surface" style={{ boxShadow: "var(--shadow-modal)" }}>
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

        <AddTaskForm
          availableProjects={availableProjects}
          autoFocusTitle
          onSuccess={onClose}
          redirectOnSuccessPath="/dashboard"
          submitLabel="Create task"
          variant="modal"
        />

        <div className="flex items-center justify-end gap-3 border-t border-border px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
