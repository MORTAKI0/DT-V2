export type WeeklyGoalFormState = {
  goalText: string;
  message: string;
  savedGoalText: string;
  status: "idle" | "error" | "success";
};

export const initialWeeklyGoalFormState: WeeklyGoalFormState = {
  goalText: "",
  message: "",
  savedGoalText: "",
  status: "idle",
};
