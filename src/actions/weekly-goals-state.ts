export type WeeklyGoalFormState = {
  goalText: string;
  message: string;
  status: "idle" | "error" | "success";
};

export const initialWeeklyGoalFormState: WeeklyGoalFormState = {
  goalText: "",
  message: "",
  status: "idle",
};
