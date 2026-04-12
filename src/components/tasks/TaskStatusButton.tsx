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
      ? "border-[#22c55e] bg-[#22c55e] text-white hover:bg-[#16a34a]"
      : tone === "warning"
        ? "border-[#d97706]/25 bg-[#fffbeb] text-[#d97706] hover:bg-[#fef3c7]"
        : "border-[#e5e7eb] bg-white text-[#6b7280] hover:bg-[#f9f9f9] hover:text-[#111111]";

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center rounded-[8px] border px-3 py-2 text-[0.8rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
