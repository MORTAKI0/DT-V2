"use client";

import { useFormStatus } from "react-dom";

type TaskStatusButtonProps = Readonly<{
  children: React.ReactNode;
  pendingLabel?: string;
  tone?: "accent" | "subtle" | "warning";
}>;

export default function TaskStatusButton({
  children,
  pendingLabel = "Saving...",
  tone = "subtle",
}: TaskStatusButtonProps) {
  const { pending } = useFormStatus();

  const className =
    tone === "accent"
      ? "border-accent/20 bg-accent/10 text-accent hover:bg-accent/16"
      : tone === "warning"
        ? "border-warning/20 bg-warning/10 text-warning hover:bg-warning/16"
        : "border-border bg-surface text-text-secondary hover:bg-surface-elevated hover:text-text-primary";

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center rounded-pill border px-3 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
