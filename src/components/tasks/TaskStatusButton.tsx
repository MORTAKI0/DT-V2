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
      ? "rounded-full bg-[#1db954] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#169c45] active:scale-[0.97] shadow-[0_1px_3px_rgba(29,185,84,0.3)]"
      : tone === "warning"
        ? "rounded-full bg-[#fff8ed] px-4 py-2 text-[12px] font-semibold text-[#b45309] hover:bg-[#fde68a] active:scale-[0.97]"
        : "rounded-full bg-black/[0.05] px-4 py-2 text-[12px] font-semibold text-[#1d1d1f] hover:bg-black/[0.08] active:scale-[0.97]";

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
