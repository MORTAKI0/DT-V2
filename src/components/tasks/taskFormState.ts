export type TaskFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const initialTaskFormState: TaskFormState = {
  status: "idle",
  message: "",
};
