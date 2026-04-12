"use client";

import { Archive, Download, PencilLine, Plus, Sparkles } from "lucide-react";
import { useState } from "react";

import type { ProjectListItem } from "../../lib/projects-shared";
import { formatMinutesCompact } from "../../lib/tasks/utils";
import ProjectEditorForm from "./ProjectEditorForm";

type ProjectManagementPanelProps = Readonly<{
  projects: ProjectListItem[];
}>;

function EmptyProjectsState() {
  return (
    <div className="rounded-[12px] border border-dashed border-[#d1d5db] bg-[#f9f9f9] px-5 py-8">
      <div className="max-w-xl">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-text-muted">
          Empty State
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
          No projects yet. Build first container before queue gets muddy.
        </h3>
      </div>
    </div>
  );
}

export default function ProjectManagementPanel({
  projects,
}: ProjectManagementPanelProps) {
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  return (
    <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(22rem,0.9fr)]">
      <div className="rounded-[12px] border border-[#e5e7eb] bg-white px-7 py-7" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="flex items-center gap-4">
          <span
            className="inline-flex h-12 w-12 items-center justify-center rounded-full text-[#1db954]"
            style={{ background: "rgba(29,185,84,0.10)" }}
          >
            <Sparkles className="h-8 w-8" />
          </span>
          <div>
            <h2 className="text-[1.25rem] font-semibold text-text-primary">Project Studio</h2>
            <p className="mt-1 text-[0.8rem] text-text-secondary">Configure a new focus stream</p>
          </div>
        </div>

        <div className="mt-6">
          <ProjectEditorForm mode="create" />
        </div>

        <div className="mt-6 grid gap-3">
          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-5 py-4">
            <div className="flex items-center gap-3">
              <Download className="h-5 w-5 text-[#1db954]" />
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Import from Jira</p>
                <p className="mt-1 text-sm font-medium text-text-primary">Bring active delivery stream in</p>
              </div>
            </div>
          </div>
          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-5 py-4">
            <div className="flex items-center gap-3">
              <Archive className="h-5 w-5 text-[#1db954]" />
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Archive Studio</p>
                <p className="mt-1 text-sm font-medium text-text-primary">Store completed streams cleanly</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-[12px] border border-[#e5e7eb] bg-[#f9f9f9] px-5 py-5" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="flex items-end justify-between gap-4 border-b border-[#e5e7eb] pb-4">
          <div>
            <p className="text-base font-semibold text-text-primary">Active Projects</p>
          </div>
          <button type="button" className="text-[12px] font-medium text-[#1db954] transition-colors hover:text-[#169c45]">
            View all
          </button>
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
                  className="rounded-[12px] border border-[#e5e7eb] bg-white px-5 py-5"
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: project.color ?? "#1db954" }}
                        />
                        <span className="rounded-full bg-[#f3f4f6] px-2 py-1 text-[0.7rem] text-text-secondary">
                          {project.completedTasks > 0 ? "In Review" : "Q4 Target"}
                        </span>
                      </div>

                      <h4 className="mt-3 text-base font-semibold text-text-primary">
                        {project.name}
                      </h4>
                      <p className="mt-2 text-sm leading-6 text-text-secondary">
                        {project.description?.trim() || "No description yet. Name and color carry this project for now."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingProjectId((currentId) =>
                          currentId === project.id ? null : project.id,
                        );
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e5e7eb] px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-[#f9f9f9] hover:text-text-primary"
                    >
                      <PencilLine className="h-4 w-4" />
                      {isEditing ? "Close edit" : "Edit"}
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-4">
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Total</p>
                      <p className="mt-1 text-[1.1rem] font-bold text-text-primary">{project.totalTasks}</p>
                    </div>
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Sched.</p>
                      <p className="mt-1 text-[1.1rem] font-bold text-text-primary">{project.scheduledTasks}</p>
                    </div>
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Backlog</p>
                      <p className="mt-1 text-[1.1rem] font-bold text-text-primary">{project.backlogTasks}</p>
                    </div>
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Plann.</p>
                      <p className="mt-1 text-[1.1rem] font-bold text-text-primary">{formatMinutesCompact(project.plannedMinutes) ?? "0m"}</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mt-2 h-1.5 rounded-full bg-[#e5e7eb]">
                      <div
                        className="h-full rounded-full transition-[width] duration-300"
                        style={{
                          width: `${completionRate}%`,
                          backgroundColor: project.color ?? "#1db954",
                        }}
                      />
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-5 border-t border-[#e5e7eb] pt-5">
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

          <div className="rounded-[12px] border-[1.5px] border-dashed border-[#d1d5db] bg-white px-5 py-5 text-center">
            <Plus className="mx-auto h-6 w-6 text-text-muted" />
            <p className="mt-3 text-sm font-medium text-text-secondary">Quick Project Template</p>
            <p className="mt-1 text-[0.65rem] uppercase tracking-[0.08em] text-text-muted">Use previous workflow</p>
          </div>
        </div>
      </div>
    </section>
  );
}
