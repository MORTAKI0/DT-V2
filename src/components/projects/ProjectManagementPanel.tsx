"use client";

import { useState } from "react";
import { PencilLine, Plus, Sparkles } from "lucide-react";

import type { ProjectListItem } from "../../lib/projects-shared";
import { formatMinutesCompact } from "../../lib/tasks/utils";
import ProjectEditorForm from "./ProjectEditorForm";

type ProjectManagementPanelProps = Readonly<{
  projects: ProjectListItem[];
}>;

function formatCreatedAt(value: string | null) {
  if (!value) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function EmptyProjectsState() {
  return (
    <div className="rounded-card border border-dashed border-border bg-background/50 px-5 py-8">
      <div className="max-w-xl">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
          Empty State
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
          No projects yet. Build first container before queue gets muddy.
        </h3>
        <p className="mt-3 text-sm leading-7 text-text-secondary">
          Create focused buckets for recurring workstreams, active builds, or
          anything that should survive beyond a single day plan.
        </p>
      </div>
    </div>
  );
}

export default function ProjectManagementPanel({
  projects,
}: ProjectManagementPanelProps) {
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  return (
    <section className="rounded-card border border-border bg-surface px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-pill border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Project Studio
            </span>
            <span className="rounded-pill border border-border bg-background px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-text-secondary">
              {projects.length} active
            </span>
          </div>

          <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-text-primary">
            Create clean project buckets. Edit them before task sprawl takes over.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
            Keep project metadata light: clear name, readable color, optional
            note. This surface stays close to planning, not heavyweight admin.
          </p>

          <div className="mt-6 rounded-card border border-border bg-background/55 p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-accent">
                <Plus className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-text-primary">New project</p>
                <p className="mt-1 text-sm text-text-secondary">
                  Add structure first, then route tasks into it.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ProjectEditorForm mode="create" />
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="rounded-card border border-border bg-background/55 p-4">
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="text-sm font-mono uppercase tracking-[0.24em] text-text-muted">
                  Active Projects
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                  Edit metadata without leaving planning view.
                </h3>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {projects.length === 0 ? (
                <EmptyProjectsState />
              ) : (
                projects.map((project) => {
                  const isEditing = editingProjectId === project.id;
                  const completionRate =
                    project.totalTasks === 0
                      ? 0
                      : Math.round((project.completedTasks / project.totalTasks) * 100);

                  return (
                    <article
                      key={project.id}
                      className="rounded-card border border-border bg-surface px-4 py-4 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-3">
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/10"
                              style={{ backgroundColor: project.color ?? "#22c55e" }}
                            />
                            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
                              Created {formatCreatedAt(project.created_at)}
                            </p>
                          </div>

                          <h4 className="mt-3 text-xl font-semibold tracking-tight text-text-primary">
                            {project.name}
                          </h4>
                          <p className="mt-2 text-sm leading-6 text-text-secondary">
                            {project.description?.trim() ||
                              "No description yet. Name and color carry this project for now."}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingProjectId((currentId) =>
                              currentId === project.id ? null : project.id,
                            );
                          }}
                          className="inline-flex items-center justify-center gap-2 rounded-pill border border-border px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-background hover:text-text-primary"
                        >
                          <PencilLine className="h-4 w-4" />
                          {isEditing ? "Close edit" : "Edit"}
                        </button>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-4">
                        <div className="rounded-control border border-border bg-background/70 px-3 py-3">
                          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-text-muted">
                            Total
                          </p>
                          <p className="mt-2 text-lg font-semibold text-text-primary">
                            {project.totalTasks}
                          </p>
                        </div>
                        <div className="rounded-control border border-border bg-background/70 px-3 py-3">
                          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-text-muted">
                            Scheduled
                          </p>
                          <p className="mt-2 text-lg font-semibold text-text-primary">
                            {project.scheduledTasks}
                          </p>
                        </div>
                        <div className="rounded-control border border-border bg-background/70 px-3 py-3">
                          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-text-muted">
                            Backlog
                          </p>
                          <p className="mt-2 text-lg font-semibold text-text-primary">
                            {project.backlogTasks}
                          </p>
                        </div>
                        <div className="rounded-control border border-border bg-background/70 px-3 py-3">
                          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-text-muted">
                            Planned
                          </p>
                          <p className="mt-2 text-lg font-semibold text-text-primary">
                            {formatMinutesCompact(project.plannedMinutes) ?? "0m"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.18em] text-text-muted">
                          <span>Completion</span>
                          <span>{completionRate}%</span>
                        </div>
                        <div className="mt-2 h-2 rounded-pill bg-background">
                          <div
                            className="h-full rounded-pill transition-[width] duration-300"
                            style={{
                              width: `${completionRate}%`,
                              backgroundColor: project.color ?? "#22c55e",
                            }}
                          />
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="mt-5 border-t border-border pt-5">
                          <ProjectEditorForm
                            mode="edit"
                            onSuccess={() => {
                              setEditingProjectId(null);
                            }}
                            project={project}
                            submitLabel="Save metadata"
                          />
                        </div>
                      ) : null}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
