"use client";

import { useAddTaskModal } from "./AddTaskModalProvider";

type OpenAddTaskButtonProps = Readonly<{
  children: React.ReactNode;
  className: string;
}>;

export default function OpenAddTaskButton({
  children,
  className,
}: OpenAddTaskButtonProps) {
  const { openAddTaskModal } = useAddTaskModal();

  return (
    <button type="button" onClick={openAddTaskModal} className={className}>
      {children}
    </button>
  );
}
