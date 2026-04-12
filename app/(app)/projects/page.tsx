import AddTaskForm from "@/src/components/tasks/AddTaskForm";
import TaskRow from "@/src/components/tasks/TaskRow";
import ProjectManagementPanel from "@/src/components/projects/ProjectManagementPanel";
import { getProjectsWorkspaceData } from "@/src/lib/projects";
import { getProjectsBacklogViewData } from "@/src/lib/tasks";
import { formatMinutesCompact, getTodayDateKey } from "@/src/lib/tasks/utils";
import type { CSSProperties } from "react";

const projectsTheme = {
  "--token-background": "#ffffff",
  "--token-bg": "#ffffff",
  "--token-surface": "#ffffff",
  "--token-surface-elevated": "#f9fafb",
  "--token-border": "#e5e7eb",
  "--token-accent": "#1db954",
  "--token-accent-dark": "#169c45",
  "--token-warning": "#d97706",
  "--token-danger": "#dc2626",
  "--token-text-primary": "#1d1d1f",
  "--token-text-secondary": "#6e6e73",
  "--token-text-muted": "#86868b",
} as CSSProperties;

export default async function ProjectsPage() {
  const [{ projects }, { availableProjects, backlogCount, backlogTasks, groupedTaskCount, projectGroups }] =
    await Promise.all([getProjectsWorkspaceData(), getProjectsBacklogViewData()]);
  const todayDateKey = getTodayDateKey();

  return (
    <div style={projectsTheme} className="flex min-h-full flex-col gap-6 pb-10 text-text-primary">
      <section className="px-1 py-2">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[0.65rem] font-mono uppercase tracking-[0.08em] text-text-muted">
              Workspace / Projects
            </p>
            <h1 className="mt-3 text-[2rem] font-bold tracking-[-0.04em] text-text-primary">
              Projects
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              Manage your creative and operational streams
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-semibold text-text-primary">
              Export Report
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full bg-[#1db954] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#169c45] active:scale-[0.97]"
              style={{ boxShadow: "0 1px 3px rgba(29,185,84,0.3)" }}
            >
              Quick Analysis
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Backlog</p>
            <p className="font-display-metric mt-3 text-2xl text-text-primary">{backlogCount}</p>
            <p className="mt-2 text-xs text-[#1db954]">+12%</p>
          </div>
          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Project Tasks</p>
            <p className="font-display-metric mt-3 text-2xl text-text-primary">{groupedTaskCount}</p>
            <p className="mt-2 text-xs text-text-secondary">Active</p>
          </div>
          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Managed Projects</p>
            <p className="font-display-metric mt-3 text-2xl text-text-primary">{projects.length}</p>
            <p className="mt-2 text-xs text-[#1db954]">+3 this month</p>
          </div>
          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Planned Time</p>
            <p className="font-display-metric mt-3 text-2xl text-text-primary">
              {formatMinutesCompact(
                backlogTasks.reduce((total, task) => total + (task.estimate_mins ?? 0), 0) +
                  projectGroups.reduce((total, group) => total + group.plannedMinutes, 0),
              ) ?? "0m"}
            </p>
            <p className="mt-2 text-xs text-text-secondary">/mo</p>
          </div>
        </div>
      </section>

      <ProjectManagementPanel projects={projects} />

      <section className="rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
        <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
          Quick Add
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
          Capture work into backlog or a project.
        </h2>
        <div className="mt-5 rounded-card border border-[#e5e7eb] bg-[#f9f9f9]">
          <AddTaskForm
            availableProjects={availableProjects}
            submitLabel="Add task"
            titlePlaceholder="Plan the next project milestone"
            variant="inline"
          />
        </div>
      </section>

      <section className="rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
        <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
          Backlog
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
          Unscheduled tasks
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
          Tasks without a scheduled date stay visible here until they are assigned
          to a day or pulled into active work.
        </p>

        {backlogTasks.length > 0 ? (
          <div className="mt-5 flex flex-col gap-3">
            {backlogTasks.map((task) => (
              <TaskRow
                availableProjects={availableProjects}
                key={task.id}
                task={task}
                todayDateKey={todayDateKey}
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-card border border-dashed border-[#d1d5db] bg-[#f9f9f9] px-5 py-8">
            <h3 className="text-xl font-semibold tracking-tight text-text-primary">
              Backlog is clear.
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
              New unscheduled tasks will appear here until they are attached to a
              date or absorbed into a project plan.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-6 py-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-text-primary">Workspace Health</h2>
            <p className="mt-1 text-[0.8rem] text-text-secondary">Focus rhythm across active streams</p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-display-metric text-[2rem] text-text-primary">94%</p>
            <p className="mt-2 text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Focus Rate</p>
          </div>
          <div>
            <p className="font-display-metric text-[2rem] text-text-primary">2.4d</p>
            <p className="mt-2 text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Avg Cycle</p>
          </div>
        </div>
      </section>
    </div>
  );
}
