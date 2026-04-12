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

async function saveWeeklyGoalWithoutConflictTarget(
  userId: string,
  weekStart: string,
  goalText: string,
) {
  const supabase = await createClient();
  const { data: existingGoals, error: selectError } = await supabase
    .from("weekly_goals")
    .select("id, created_at")
    .eq("user_id", userId)
    .eq("week_start", weekStart)
    .order("created_at", { ascending: false });

  if (selectError) {
    throw new Error(selectError.message || "Could not check the existing weekly goal.");
  }

  const [goalToKeep, ...duplicateGoals] = existingGoals ?? [];

  if (duplicateGoals.length > 0) {
    const duplicateIds = duplicateGoals
      .map((goal) => goal.id)
      .filter((goalId): goalId is string => Boolean(goalId));

    if (duplicateIds.length > 0) {
      const { error: deleteError } = await supabase
        .from("weekly_goals")
        .delete()
        .in("id", duplicateIds)
        .eq("user_id", userId);

      if (deleteError) {
        throw new Error(deleteError.message || "Could not clean up duplicate weekly goals.");
      }
    }
  }

  if (goalToKeep?.id) {
    const { data, error } = await supabase
      .from("weekly_goals")
      .update({
        goal_text: goalText,
      })
      .eq("id", goalToKeep.id)
      .eq("user_id", userId)
      .select("goal_text")
      .single();

    if (error) {
      throw new Error(error.message || "Could not update the weekly goal.");
    }

    return data;
  }

  const { data, error } = await supabase
    .from("weekly_goals")
    .insert({
      user_id: userId,
      week_start: weekStart,
      goal_text: goalText,
    })
    .select("goal_text")
    .single();

  if (error) {
    throw new Error(error.message || "Could not create the weekly goal.");
  }

  return data;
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
      savedGoalText: "",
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

    if (error && !error.message.includes("ON CONFLICT specification")) {
      return {
        goalText: parsed.data.goalText,
        message: error.message || "Could not save the weekly goal.",
        savedGoalText: "",
        status: "error",
      };
    }

    const persistedGoal =
      data ??
      (await saveWeeklyGoalWithoutConflictTarget(
        userId,
        parsed.data.weekStart,
        parsed.data.goalText,
      ));

    revalidatePath("/week");

    return {
      goalText: persistedGoal.goal_text ?? parsed.data.goalText,
      message: "Weekly goal saved.",
      savedGoalText: persistedGoal.goal_text ?? parsed.data.goalText,
      status: "success",
    };
  } catch (error) {
    return {
      goalText: parsed.data.goalText,
      message: error instanceof Error ? error.message : "Could not save the weekly goal.",
      savedGoalText: "",
      status: "error",
    };
  }
}
