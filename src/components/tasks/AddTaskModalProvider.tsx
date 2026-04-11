"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { TaskProjectOption } from "../../lib/tasks";
import AddTaskModal from "./AddTaskModal";

type AddTaskModalContextValue = {
  openAddTaskModal: () => void;
  closeAddTaskModal: () => void;
};

const AddTaskModalContext = createContext<AddTaskModalContextValue | null>(null);

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

export function AddTaskModalProvider({
  availableProjects,
  children,
}: Readonly<{
  availableProjects: TaskProjectOption[];
  children: React.ReactNode;
}>) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isOpenShortcut =
        event.key.toLowerCase() === "n" || event.code.toLowerCase() === "keyn";

      if (
        !isOpenShortcut ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      event.preventDefault();
      setIsOpen(true);
    };

    // Register on both document and window so the shortcut still works
    // when focus/propagation differs across browsers.
    document.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <AddTaskModalContext.Provider
      value={{
        openAddTaskModal: () => setIsOpen(true),
        closeAddTaskModal: () => setIsOpen(false),
      }}
    >
      {children}
      <AddTaskModal
        availableProjects={availableProjects}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </AddTaskModalContext.Provider>
  );
}

export function useAddTaskModal() {
  const context = useContext(AddTaskModalContext);

  if (!context) {
    throw new Error("useAddTaskModal must be used within AddTaskModalProvider");
  }

  return context;
}
