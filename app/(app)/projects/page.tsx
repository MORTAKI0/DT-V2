import AddTaskForm from "@/src/components/tasks/AddTaskForm";
import TaskRow from "@/src/components/tasks/TaskRow";
import ProjectManagementPanel from "@/src/components/projects/ProjectManagementPanel";
import { getProjectsWorkspaceData } from "@/src/lib/projects";
import { getProjectsBacklogViewData } from "@/src/lib/tasks";
import { formatMinutesCompact, getTodayDateKey } from "@/src/lib/tasks/utils";

export default async function ProjectsPage() {
  const [{ projects }, { availableProjects, backlogCount, backlogTasks, groupedTaskCount, projectGroups }] =
    await Promise.all([getProjectsWorkspaceData(), getProjectsBacklogViewData()]);
  const todayDateKey = getTodayDateKey();

  return (
    <div className="flex min-h-full flex-col gap-6 pb-10">
      <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
          Projects
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
          Project workspace and backlog control
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
          Create projects, tune their metadata, and keep unscheduled task flow visible
          in same planning surface. The page stays light, but no longer punts on
          project CRUD.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-card border border-border bg-background/60 px-4 py-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
              Backlog
            </p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              {backlogCount}
            </p>
          </div>
          <div className="rounded-card border border-border bg-background/60 px-4 py-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
              Project Tasks
            </p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              {groupedTaskCount}
            </p>
          </div>
          <div className="rounded-card border border-border bg-background/60 px-4 py-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
              Managed Projects
            </p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              {projects.length}
            </p>
          </div>
          <div className="rounded-card border border-border bg-background/60 px-4 py-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-muted">
              Planned Time
            </p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
              {formatMinutesCompact(
                backlogTasks.reduce((total, task) => total + (task.estimate_mins ?? 0), 0) +
                  projectGroups.reduce((total, group) => total + group.plannedMinutes, 0),
              ) ?? "0m"}
            </p>
          </div>
        </div>
      </section>

      <ProjectManagementPanel projects={projects} />

      <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
        <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
          Quick Add
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
          Capture work into backlog or a project.
        </h2>
        <div className="mt-5 rounded-card border border-border bg-background/50">
          <AddTaskForm
            availableProjects={availableProjects}
            submitLabel="Add task"
            titlePlaceholder="Plan the next project milestone"
            variant="inline"
          />
        </div>
      </section>

      <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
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
          <div className="mt-5 rounded-card border border-dashed border-border bg-background/50 px-5 py-8">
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

      <section className="flex flex-col gap-4">
        <div>
          <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
            Project Groups
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
            Linked task queues by project
          </h2>
        </div>

        {projectGroups.length > 0 ? (
          projectGroups.map((group) => (
            <section
              key={group.project.id}
              className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
            >
              <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: group.project.color ?? "#22c55e" }}
                    />
                    <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
                      Project
                    </p>
                  </div>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                    {group.project.name}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary">
                    {group.total} tasks
                  </span>
                  <span className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary">
                    {group.completed} done
                  </span>
                  <span className="rounded-pill border border-border bg-background px-3 py-1 text-xs text-text-secondary">
                    {formatMinutesCompact(group.plannedMinutes) ?? "0m"} planned
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3">
                {group.tasks.map((task) => (
                  <TaskRow
                    availableProjects={availableProjects}
                    key={task.id}
                    task={task}
                    todayDateKey={todayDateKey}
                  />
                ))}
              </div>
            </section>
          ))
        ) : (
          <section className="rounded-card border border-dashed border-border bg-surface px-6 py-8">
            <h3 className="text-xl font-semibold tracking-tight text-text-primary">
              No project-linked tasks yet.
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
              As soon as tasks are assigned to projects, they will be grouped here
              without needing a separate projects CRUD surface first.
            </p>
          </section>
        )}
      </section>
    </div>
  );
}
