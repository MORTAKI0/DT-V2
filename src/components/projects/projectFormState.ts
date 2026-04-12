export type ProjectFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const initialProjectFormState: ProjectFormState = {
  status: "idle",
  message: "",
};
