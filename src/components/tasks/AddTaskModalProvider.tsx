"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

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
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "n" ||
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

    window.addEventListener("keydown", handleKeyDown);
    return () => {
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
      <AddTaskModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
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
