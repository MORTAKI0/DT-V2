"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function TaskRouteRetry() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      disabled={isPending}
      className="inline-flex items-center justify-center rounded-pill border border-border px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending ? "Refreshing..." : "Retry"}
    </button>
  );
}
