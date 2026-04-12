"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { ProjectFormState } from "../components/projects/projectFormState";
import { DEFAULT_PROJECT_COLOR } from "../lib/projects-shared";
import { createClient } from "../lib/supabase/server";

const projectIdSchema = z.string().uuid("Project id is invalid.");
const colorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Project color must be valid hex.");

const projectInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Project name is required.")
    .max(80, "Project name is too long."),
  color: colorSchema.default(DEFAULT_PROJECT_COLOR),
  description: z
    .string()
    .trim()
    .max(400, "Description is too long.")
    .optional(),
});

const updateProjectSchema = projectInputSchema.extend({
  projectId: projectIdSchema,
});

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You need to be signed in to update projects.");
  }

  return {
    supabase,
    userId: user.id,
  };
}

function buildProjectFormState(
  status: ProjectFormState["status"],
  message: string,
): ProjectFormState {
  return { status, message };
}

function toProjectValues(formData: FormData) {
  return {
    name: formData.get("name"),
    color: formData.get("color") || DEFAULT_PROJECT_COLOR,
    description: formData.get("description") ?? "",
  };
}

function revalidateProjectPaths() {
  revalidatePath("/projects");
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/tasks/new");
}

export async function createProject(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const parsed = projectInputSchema.safeParse(toProjectValues(formData));

  if (!parsed.success) {
    return buildProjectFormState(
      "error",
      parsed.error.issues[0]?.message ?? "Project details are invalid.",
    );
  }

  try {
    const { supabase, userId } = await getAuthenticatedClient();
    const { error } = await supabase.from("projects").insert({
      user_id: userId,
      name: parsed.data.name,
      color: parsed.data.color,
      description: parsed.data.description || null,
    });

    if (error) {
      return buildProjectFormState("error", error.message || "Could not create the project.");
    }

    revalidateProjectPaths();
    return buildProjectFormState("success", "Project created.");
  } catch (error) {
    return buildProjectFormState(
      "error",
      error instanceof Error ? error.message : "Could not create the project.",
    );
  }
}

export async function updateProject(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const parsed = updateProjectSchema.safeParse({
    projectId: formData.get("projectId"),
    ...toProjectValues(formData),
  });

  if (!parsed.success) {
    return buildProjectFormState(
      "error",
      parsed.error.issues[0]?.message ?? "Project update is invalid.",
    );
  }

  try {
    const { supabase, userId } = await getAuthenticatedClient();
    const { error } = await supabase
      .from("projects")
      .update({
        name: parsed.data.name,
        color: parsed.data.color,
        description: parsed.data.description || null,
      })
      .eq("id", parsed.data.projectId)
      .eq("user_id", userId);

    if (error) {
      return buildProjectFormState("error", error.message || "Could not update the project.");
    }

    revalidateProjectPaths();
    return buildProjectFormState("success", "Project updated.");
  } catch (error) {
    return buildProjectFormState(
      "error",
      error instanceof Error ? error.message : "Could not update the project.",
    );
  }
}
