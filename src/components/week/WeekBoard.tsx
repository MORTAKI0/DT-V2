"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useMemo, useRef, useState, useTransition } from "react";

import { scheduleTask } from "@/src/actions/tasks";
import type { TaskListItem, WeekDayBucket, WeekViewData } from "@/src/lib/tasks";
import { formatMinutesCompact } from "@/src/lib/tasks/utils";

import WeekTaskCard from "./WeekTaskCard";
import WeekDraggableTaskCard from "./WeekDraggableTaskCard";
import WeekUnscheduledPanel from "./WeekUnscheduledPanel";
import WeeklyGoalCard from "./WeeklyGoalCard";

type WeekBoardProps = Readonly<{
  weekData: WeekViewData;
}>;

type BoardState = {
  days: WeekDayBucket[];
  unscheduledTasks: TaskListItem[];
};

function buildScheduleFormData(taskId: string, scheduledDate: string | null) {
  const formData = new FormData();
  formData.set("taskId", taskId);
  formData.set("scheduledDate", scheduledDate ?? "");
  return formData;
}

function deriveTaskStats(tasks: TaskListItem[]) {
  return {
    completed: tasks.filter((task) => task.status === "done").length,
    plannedMinutes: tasks.reduce(
      (totalMinutes, task) => totalMinutes + (task.estimate_mins ?? 0),
      0,
    ),
    total: tasks.length,
  };
}

function findTaskContainerId(state: BoardState, taskId: string) {
  if (state.unscheduledTasks.some((task) => task.id === taskId)) {
    return "backlog";
  }

  for (const day of state.days) {
    if (day.tasks.some((task) => task.id === taskId)) {
      return day.dateKey;
    }
  }

  return null;
}

function isValidDropTarget(state: BoardState, targetId: string) {
  return (
    targetId === "backlog" || state.days.some((day) => day.dateKey === targetId)
  );
}

function resolveDropTargetId(state: BoardState, overId: string) {
  if (isValidDropTarget(state, overId)) {
    return overId;
  }

  return findTaskContainerId(state, overId);
}

function moveTask(
  state: BoardState,
  taskId: string,
  sourceId: string,
  destinationId: string,
): BoardState {
  let movedTask: TaskListItem | null = null;

  const nextUnscheduledTasks =
    sourceId === "backlog"
      ? state.unscheduledTasks.filter((task) => {
          if (task.id !== taskId) {
            return true;
          }

          movedTask = task;
          return false;
        })
      : state.unscheduledTasks;

  const nextDays = state.days.map((day) => {
    if (day.dateKey !== sourceId) {
      return day;
    }

    const tasks = day.tasks.filter((task) => {
      if (task.id !== taskId) {
        return true;
      }

      movedTask = task;
      return false;
    });
    const stats = deriveTaskStats(tasks);

    return {
      ...day,
      ...stats,
      tasks,
    };
  });

  if (!movedTask) {
    return state;
  }

  const resolvedTask: TaskListItem = movedTask;
  const updatedTask: TaskListItem = {
    ...resolvedTask,
    scheduled_date: destinationId === "backlog" ? null : destinationId,
  };

  if (destinationId === "backlog") {
    return {
      days: nextDays,
      unscheduledTasks: [...nextUnscheduledTasks, updatedTask],
    };
  }

  return {
    unscheduledTasks: nextUnscheduledTasks,
    days: nextDays.map((day) => {
      if (day.dateKey !== destinationId) {
        return day;
      }

      const tasks = [...day.tasks, updatedTask];
      const stats = deriveTaskStats(tasks);

      return {
        ...day,
        ...stats,
        tasks,
      };
    }),
  };
}

function WeekDayLane({
  day,
  todayDateKey,
  onNativeDropTask,
}: Readonly<{
  day: WeekDayBucket;
  todayDateKey: string;
  onNativeDropTask: (taskId: string, destinationId: string) => void;
}>) {
  const { isOver, setNodeRef } = useDroppable({
    id: day.dateKey,
  });
  const isToday = day.isToday;

  return (
    <article
      data-testid={`week-day-lane-${day.dateKey}`}
      ref={setNodeRef}
      onDragOver={(event) => {
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        const taskId =
          event.dataTransfer.getData("application/x-doittimer-task-id") ||
          event.dataTransfer.getData("text/plain");

        if (taskId) {
          onNativeDropTask(taskId, day.dateKey);
        }
      }}
      className={`flex min-h-[40rem] flex-col rounded-[12px] border transition-colors ${
        isOver
          ? "border-[#1db954]/40 bg-[rgba(29,185,84,0.08)]"
          : isToday
            ? "border-[1.5px] border-[rgba(29,185,84,0.25)] bg-[rgba(29,185,84,0.04)]"
            : "border-[rgba(0,0,0,0.08)] bg-[#f5f5f7]"
      }`}
    >
      <header className={`border-b px-4 py-4 ${isToday ? "border-accent/25" : "border-border"}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className={`text-[0.65rem] font-mono uppercase tracking-[0.08em] ${
                isToday ? "text-accent" : "text-text-muted"
              }`}
            >
              {day.shortLabel}
            </p>
          </div>
          <div className="text-right">
            <p className={`text-[1.75rem] font-bold tracking-tight ${isToday ? "text-accent" : "text-text-primary"}`}>
              {day.dayNumber}
            </p>
            {isToday ? (
              <span className="mt-2 inline-flex rounded-full bg-[#1db954] px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.08em] text-white">
                Today
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] text-text-secondary">
            {day.total} scheduled
          </span>
          <span className="rounded-full border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] text-text-secondary">
            {day.completed} done
          </span>
          <span className="rounded-full border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] text-text-secondary">
            {day.plannedMinutes > 0 ? `${formatMinutesCompact(day.plannedMinutes)} planned` : "No estimate"}
          </span>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {day.tasks.map((task) => (
          <WeekDraggableTaskCard key={task.id} task={task} todayDateKey={todayDateKey} />
        ))}

        <div
          className={`mt-auto rounded-[10px] border-[1.5px] border-dashed px-3 py-4 ${
            isToday
              ? "border-[rgba(29,185,84,0.18)] bg-white/50"
              : "border-[rgba(0,0,0,0.08)] bg-white/60"
          }`}
        >
          <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted">
            Drop Zone
          </p>
          <p className="mt-2 text-sm font-medium text-text-primary">
            {day.total > 0 ? "Move tasks here to rebalance the week." : "Drop a task here to schedule it."}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function WeekBoard({ weekData }: WeekBoardProps) {
  const [boardState, setBoardState] = useState<BoardState>({
    days: weekData.days,
    unscheduledTasks: weekData.unscheduledTasks,
  });
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string>("");
  const [isPending, startLocalTransition] = useTransition();
  const latestMoveRequestIdRef = useRef(0);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  const activeTask = useMemo(() => {
    if (!activeTaskId) {
      return null;
    }

    for (const task of boardState.unscheduledTasks) {
      if (task.id === activeTaskId) {
        return task;
      }
    }

    for (const day of boardState.days) {
      for (const task of day.tasks) {
        if (task.id === activeTaskId) {
          return task;
        }
      }
    }

    return null;
  }, [activeTaskId, boardState.days, boardState.unscheduledTasks]);

  const moveTaskWithPersistence = (activeId: string, overId: string) => {
    const resolvedTargetId = resolveDropTargetId(boardState, overId);
    const sourceId = findTaskContainerId(boardState, activeId);
    if (!sourceId || !resolvedTargetId || sourceId === resolvedTargetId) {
      return;
    }

    const previousState = boardState;
    const nextState = moveTask(boardState, activeId, sourceId, resolvedTargetId);
    setBoardState(nextState);
    setInlineError("");
    const requestId = latestMoveRequestIdRef.current + 1;
    latestMoveRequestIdRef.current = requestId;

    startLocalTransition(async () => {
      try {
        await scheduleTask(
          buildScheduleFormData(
            activeId,
            resolvedTargetId === "backlog" ? null : resolvedTargetId,
          ),
        );
      } catch (error) {
        if (requestId !== latestMoveRequestIdRef.current) {
          return;
        }

        setBoardState(previousState);
        setInlineError(
          error instanceof Error
            ? error.message
            : "Could not move the task. The board was reset.",
        );
      }
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTaskId(null);

    const activeId = `${event.active.id}`;
    const overId = event.over ? `${event.over.id}` : null;

    if (!overId) {
      return;
    }

    moveTaskWithPersistence(activeId, overId);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[12px] border border-border bg-surface shadow-none">
        {inlineError ? (
          <div className="border-b border-danger/20 bg-danger/10 px-6 py-4 text-sm text-danger">
            {inlineError}
          </div>
        ) : null}

        {isPending ? (
          <div className="border-b border-border px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Syncing schedule changes...
          </div>
        ) : null}

        <DndContext
          id="week-board-dnd-context"
          sensors={sensors}
          collisionDetection={(args) => {
            const pointerIntersections = pointerWithin(args);
            return pointerIntersections.length > 0 ? pointerIntersections : closestCenter(args);
          }}
          onDragStart={(event) => setActiveTaskId(`${event.active.id}`)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveTaskId(null)}
        >
          <div className="overflow-x-auto px-4 py-4 sm:px-6">
            <div className="grid min-w-[108rem] grid-cols-[minmax(18rem,1.15fr)_repeat(7,minmax(12rem,1fr))] gap-3">
              <WeekUnscheduledPanel
                tasks={boardState.unscheduledTasks}
                todayDateKey={weekData.todayDateKey}
                onNativeDropTask={(taskId) => {
                  moveTaskWithPersistence(taskId, "backlog");
                }}
              />
              {boardState.days.map((day) => (
                <WeekDayLane
                  key={day.dateKey}
                  day={day}
                  todayDateKey={weekData.todayDateKey}
                  onNativeDropTask={moveTaskWithPersistence}
                />
              ))}
            </div>
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="w-[18rem] rotate-[1.5deg] opacity-95">
                <WeekTaskCard task={activeTask} todayDateKey={weekData.todayDateKey} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <aside className="grid gap-4 xl:grid-cols-2">
        <WeeklyGoalCard
          weekLabel={weekData.weekRangeLabel}
          weekStartDateKey={weekData.weekStartDateKey}
          weeklyGoal={weekData.weeklyGoal}
        />

        <section className="rounded-[12px] border border-border bg-[#f9f9f9] px-5 py-5 shadow-none">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-semibold text-text-primary">Project progress</p>
              <p className="mt-1 text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Weekly execution</p>
            </div>
            <p className="text-sm font-semibold text-[#1db954]">
              {Math.round((boardState.days.filter((day) => day.completed > 0).length / 7) * 100)}%
            </p>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e5e7eb]">
            <div
              className="h-full rounded-full bg-[#1db954]"
              style={{ width: `${Math.round((boardState.days.filter((day) => day.completed > 0).length / 7) * 100)}%` }}
            />
          </div>
        </section>
      </aside>
    </div>
  );
}
