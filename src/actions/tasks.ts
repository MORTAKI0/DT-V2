"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "../lib/supabase/server";
import type { CreateTaskFormState } from "../components/tasks/createTaskFormState";

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required.").max(200, "Task title is too long."),
  scheduledDate: z.union([z.literal(""), z.string().date()]).optional(),
  estimateMins: z
    .union([
      z.literal(""),
      z
        .string()
        .regex(/^\d+$/, "Estimate must be a whole number of minutes.")
        .transform((value) => Number.parseInt(value, 10))
        .pipe(z.number().int().positive("Estimate must be at least 1 minute.").max(1440)),
    ])
    .optional(),
});

const updateTaskStatusSchema = z.object({
  taskId: z.string().uuid("Task id is invalid."),
  status: z.enum(["todo", "in_progress", "done"]),
});

export async function createTask(
  _prevState: CreateTaskFormState,
  formData: FormData,
): Promise<CreateTaskFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "You need to be signed in to create a task.",
    };
  }

  const parsed = createTaskSchema.safeParse({
    title: formData.get("title"),
    scheduledDate: formData.get("scheduledDate"),
    estimateMins: formData.get("estimateMins"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];

    return {
      status: "error",
      message: firstIssue?.message ?? "Task details are invalid.",
    };
  }

  const { title, scheduledDate, estimateMins } = parsed.data;
  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    title,
    scheduled_date: scheduledDate || null,
    estimate_mins: typeof estimateMins === "number" ? estimateMins : null,
  });

  if (error) {
    return {
      status: "error",
      message: error.message || "Could not create the task.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/projects");
  revalidatePath("/tasks/new");

  return {
    status: "success",
    message: "Task created.",
  };
}

export async function updateTaskStatus(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You need to be signed in to update a task.");
  }

  const parsed = updateTaskStatusSchema.safeParse({
    taskId: formData.get("taskId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Task update is invalid.");
  }

  const { taskId, status } = parsed.data;
  const updatePayload =
    status === "done"
      ? {
          status,
          completed_at: new Date().toISOString(),
          timer_started_at: null,
        }
      : {
          status,
          completed_at: null,
          timer_started_at: status === "todo" ? null : undefined,
        };

  const { error } = await supabase
    .from("tasks")
    .update(updatePayload)
    .eq("id", taskId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message || "Could not update the task.");
  }

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/projects");
}
