"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "../lib/supabase/server";
import type { WeeklyGoalFormState } from "./weekly-goals-state";

const weeklyGoalSchema = z.object({
  goalText: z.string().trim().min(1, "Weekly goal cannot be empty.").max(400, "Weekly goal is too long."),
  weekStart: z.string().date("Week start is invalid."),
});

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You need to be signed in to update the weekly goal.");
  }

  return {
    supabase,
    userId: user.id,
  };
}

export async function upsertWeeklyGoal(
  _prevState: WeeklyGoalFormState,
  formData: FormData,
): Promise<WeeklyGoalFormState> {
  const parsed = weeklyGoalSchema.safeParse({
    goalText: formData.get("goalText"),
    weekStart: formData.get("weekStart"),
  });

  if (!parsed.success) {
    return {
      goalText: `${formData.get("goalText") ?? ""}`.trim(),
      message: parsed.error.issues[0]?.message ?? "Weekly goal is invalid.",
      status: "error",
    };
  }

  try {
    const { supabase, userId } = await getAuthenticatedClient();
    const { data, error } = await supabase
      .from("weekly_goals")
      .upsert(
        {
          user_id: userId,
          week_start: parsed.data.weekStart,
          goal_text: parsed.data.goalText,
        },
        {
          onConflict: "user_id,week_start",
        },
      )
      .select("goal_text")
      .single();

    if (error) {
      return {
        goalText: parsed.data.goalText,
        message: error.message || "Could not save the weekly goal.",
        status: "error",
      };
    }

    revalidatePath("/week");

    return {
      goalText: data.goal_text ?? parsed.data.goalText,
      message: "Weekly goal saved.",
      status: "success",
    };
  } catch (error) {
    return {
      goalText: parsed.data.goalText,
      message: error instanceof Error ? error.message : "Could not save the weekly goal.",
      status: "error",
    };
  }
}
