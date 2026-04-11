"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { TaskFormState } from "../components/tasks/taskFormState";
import type {
  CreateTaskInput,
  DeleteTaskInput,
  ScheduleTaskInput,
  UpdateTaskInput,
} from "../lib/tasks";
import { createClient } from "../lib/supabase/server";
import { parseEstimate } from "../lib/tasks/utils";

const taskIdSchema = z.string().uuid("Task id is invalid.");
const projectIdSchema = z.union([z.literal(""), z.string().uuid("Project is invalid.")]);
const scheduledDateSchema = z.union([z.literal(""), z.string().date("Date is invalid.")]);

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required.").max(200, "Task title is too long."),
  scheduledDate: scheduledDateSchema.optional(),
  estimate: z.string().optional(),
  projectId: projectIdSchema.optional(),
});

const updateTaskSchema = z.object({
  taskId: taskIdSchema,
  title: z.string().trim().min(1, "Task title is required.").max(200, "Task title is too long."),
  estimate: z.string().optional(),
  projectId: projectIdSchema.optional(),
});

const scheduleTaskSchema = z.object({
  taskId: taskIdSchema,
  scheduledDate: scheduledDateSchema.optional(),
});

const updateTaskStatusSchema = z.object({
  taskId: taskIdSchema,
  status: z.enum(["todo", "in_progress", "done"]),
});

const deleteTaskSchema = z.object({
  taskId: taskIdSchema,
});

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You need to be signed in to update tasks.");
  }

  return {
    supabase,
    userId: user.id,
  };
}

function revalidateTaskPaths(includeDashboard = false) {
  revalidatePath("/today");
  revalidatePath("/week");
  revalidatePath("/projects");

  if (includeDashboard) {
    revalidatePath("/dashboard");
  }
}

function buildTaskFormState(
  status: TaskFormState["status"],
  message: string,
): TaskFormState {
  return { status, message };
}

function parseEstimateField(
  estimate: string | undefined,
): { estimateMins: number | null } | { error: string } {
  const parsedEstimate = parseEstimate(estimate);

  if ("error" in parsedEstimate) {
    return {
      error: parsedEstimate.error ?? "Estimate is invalid.",
    };
  }

  return {
    estimateMins: parsedEstimate.minutes,
  };
}

function toCreateTaskInput(formData: FormData):
  | { value: CreateTaskInput }
  | { error: string } {
  const parsed = createTaskSchema.safeParse({
    title: formData.get("title"),
    scheduledDate: formData.get("scheduledDate"),
    estimate: formData.get("estimate"),
    projectId: formData.get("projectId"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Task details are invalid.",
    };
  }

  const estimate = parseEstimateField(parsed.data.estimate);
  if ("error" in estimate) {
    return estimate;
  }

  return {
    value: {
      title: parsed.data.title,
      scheduledDate: parsed.data.scheduledDate || null,
      estimateMins: estimate.estimateMins,
      projectId: parsed.data.projectId || null,
    },
  };
}

function toUpdateTaskInput(formData: FormData):
  | { value: UpdateTaskInput }
  | { error: string } {
  const parsed = updateTaskSchema.safeParse({
    taskId: formData.get("taskId"),
    title: formData.get("title"),
    estimate: formData.get("estimate"),
    projectId: formData.get("projectId"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Task update is invalid.",
    };
  }

  const estimate = parseEstimateField(parsed.data.estimate);
  if ("error" in estimate) {
    return estimate;
  }

  return {
    value: {
      taskId: parsed.data.taskId,
      title: parsed.data.title,
      estimateMins: estimate.estimateMins,
      projectId: parsed.data.projectId || null,
    },
  };
}

function toScheduleTaskInput(formData: FormData):
  | { value: ScheduleTaskInput }
  | { error: string } {
  const parsed = scheduleTaskSchema.safeParse({
    taskId: formData.get("taskId"),
    scheduledDate: formData.get("scheduledDate"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Scheduling details are invalid.",
    };
  }

  return {
    value: {
      taskId: parsed.data.taskId,
      scheduledDate: parsed.data.scheduledDate || null,
    },
  };
}

function toDeleteTaskInput(formData: FormData):
  | { value: DeleteTaskInput }
  | { error: string } {
  const parsed = deleteTaskSchema.safeParse({
    taskId: formData.get("taskId"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Task delete is invalid.",
    };
  }

  return {
    value: {
      taskId: parsed.data.taskId,
    },
  };
}

export async function createTask(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const input = toCreateTaskInput(formData);

  if ("error" in input) {
    return buildTaskFormState("error", input.error);
  }

  try {
    const { supabase, userId } = await getAuthenticatedClient();
    const { error } = await supabase.from("tasks").insert({
      user_id: userId,
      title: input.value.title,
      scheduled_date: input.value.scheduledDate,
      estimate_mins: input.value.estimateMins,
      project_id: input.value.projectId,
    });

    if (error) {
      return buildTaskFormState("error", error.message || "Could not create the task.");
    }

    revalidateTaskPaths();
    return buildTaskFormState("success", "Task created.");
  } catch (error) {
    return buildTaskFormState(
      "error",
      error instanceof Error ? error.message : "Could not create the task.",
    );
  }
}

export async function updateTask(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const input = toUpdateTaskInput(formData);

  if ("error" in input) {
    return buildTaskFormState("error", input.error);
  }

  try {
    const { supabase, userId } = await getAuthenticatedClient();
    const { error } = await supabase
      .from("tasks")
      .update({
        title: input.value.title,
        estimate_mins: input.value.estimateMins,
        project_id: input.value.projectId,
      })
      .eq("id", input.value.taskId)
      .eq("user_id", userId);

    if (error) {
      return buildTaskFormState("error", error.message || "Could not update the task.");
    }

    revalidateTaskPaths();
    return buildTaskFormState("success", "Task updated.");
  } catch (error) {
    return buildTaskFormState(
      "error",
      error instanceof Error ? error.message : "Could not update the task.",
    );
  }
}

export async function submitTaskUpdate(formData: FormData): Promise<void> {
  const result = await updateTask(
    {
      status: "idle",
      message: "",
    },
    formData,
  );

  if (result.status === "error") {
    throw new Error(result.message);
  }
}

export async function scheduleTask(formData: FormData): Promise<void> {
  const input = toScheduleTaskInput(formData);

  if ("error" in input) {
    throw new Error(input.error);
  }

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      scheduled_date: input.value.scheduledDate,
    })
    .eq("id", input.value.taskId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message || "Could not update the task schedule.");
  }

  revalidateTaskPaths();
}

export async function updateTaskStatus(formData: FormData): Promise<void> {
  const parsed = updateTaskStatusSchema.safeParse({
    taskId: formData.get("taskId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Task update is invalid.");
  }

  const { supabase, userId } = await getAuthenticatedClient();
  const updatePayload =
    parsed.data.status === "done"
      ? {
          status: parsed.data.status,
          completed_at: new Date().toISOString(),
          timer_started_at: null,
        }
      : {
          status: parsed.data.status,
          completed_at: null,
          timer_started_at: parsed.data.status === "todo" ? null : undefined,
        };

  const { error } = await supabase
    .from("tasks")
    .update(updatePayload)
    .eq("id", parsed.data.taskId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message || "Could not update the task.");
  }

  revalidateTaskPaths(true);
}

export async function deleteTask(formData: FormData): Promise<void> {
  const input = toDeleteTaskInput(formData);

  if ("error" in input) {
    throw new Error(input.error);
  }

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", input.value.taskId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message || "Could not delete the task.");
  }

  revalidateTaskPaths();
}
