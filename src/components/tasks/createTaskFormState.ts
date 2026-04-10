export type CreateTaskFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const initialCreateTaskFormState: CreateTaskFormState = {
  status: "idle",
  message: "",
};
